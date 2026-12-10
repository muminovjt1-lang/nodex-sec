begin;

alter table public.profiles add column account_status text not null default 'active'
  check (account_status in ('active', 'suspended', 'banned'));
alter table public.challenges drop constraint challenges_difficulty_check;
alter table public.challenges add constraint challenges_difficulty_check
  check (difficulty in ('Easy', 'Medium', 'Hard', 'Insane'));
alter table public.solves add column awarded_points integer check (awarded_points > 0);
alter table public.writeups add column challenge_id uuid references public.challenges,
  add column featured boolean not null default false;
alter table public.announcements add column priority text not null default 'info'
  check (priority in ('info', 'warning', 'alert'));
alter table public.tools add column category text not null default 'General' check (char_length(category) between 1 and 80),
  add column sort_order integer not null default 0 check (sort_order between 0 and 100000);
alter table public.tools drop constraint tools_url_check;
alter table public.tools add constraint tools_url_check check (char_length(url) between 1 and 2048 and (
  url ~ '^https?://[^[:space:]]+$' or (url ~ '^/[a-zA-Z0-9_-][^[:space:]]*$' and strpos(url, chr(92)) = 0)
));

update public.tools set category = case when collection = 'kali' then 'Kali documentation'
  when name in ('Cryptii','CyberChef','dCode','URL Decoder') then 'Encoding and analysis'
  when name in ('IP Location','Wayback Machine','OpenStreetMap') then 'OSINT'
  else 'Security reference' end;
with positions as (select id, row_number() over (partition by collection order by name, id) * 10 as position from public.tools)
update public.tools t set sort_order = p.position from positions p where t.id = p.id;
update public.writeups w set challenge_id = c.id from public.challenges c where c.title = w.challenge_title and c.deleted_at is null;

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles on delete set null,
  actor_handle text not null,
  action text not null,
  entity text not null,
  target_id uuid not null,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table public.submission_limits (
  user_id uuid not null references public.profiles on delete cascade,
  window_start timestamptz not null,
  challenge_id uuid not null references public.challenges,
  blocked_count integer not null default 1,
  last_seen timestamptz not null default now(),
  primary key (user_id, window_start)
);
create index on public.admin_audit_logs (created_at desc, id);
create index on public.submissions (created_at desc, id);
create index on public.submission_limits (last_seen desc);
alter table public.admin_audit_logs enable row level security;
alter table public.submission_limits enable row level security;
revoke all on public.admin_audit_logs, public.submission_limits from public, anon, authenticated;
grant select on public.admin_audit_logs, public.submission_limits to authenticated;
create policy admin_audit_read on public.admin_audit_logs for select to authenticated using ((select public.is_admin()));
create policy submission_limits_read on public.submission_limits for select to authenticated using ((select public.is_admin()));
drop policy solve_read on public.solves;
create policy solve_read on public.solves for select to authenticated using (
  user_id = (select auth.uid()) and exists (
    select 1 from public.profiles p where p.id = user_id and p.account_status = 'active'
  )
);
create policy solve_admin_read on public.solves for select to authenticated using ((select public.is_admin()));
drop policy failed_submission_read on public.submissions;
create policy submission_admin_read on public.submissions for select to authenticated using ((select public.is_admin()));
revoke select on public.submissions from authenticated;
grant select (id, user_id, challenge_id, is_correct, ip_or_meta, created_at) on public.submissions to authenticated;

grant insert (challenge_id, featured), update (challenge_id, featured) on public.writeups to authenticated;
grant insert (priority), update (priority) on public.announcements to authenticated;
grant insert (name, description, url, collection, category, sort_order),
  update (name, description, url, collection, category, sort_order), delete on public.tools to authenticated;
create policy tools_manage on public.tools for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and account_status = 'active');
$$;

create or replace function public.leaderboard()
returns table (handle text, bal integer, solved bigint)
language sql stable security definer set search_path = '' as $$
  select p.handle, p.bal, (select count(*) from public.solves where user_id = p.id)
  from public.profiles p join auth.users u on u.id = p.id
  where u.email_confirmed_at is not null and p.account_status = 'active'
  order by p.bal desc, p.handle limit 100;
$$;

create function public.record_admin_action(p_action text, p_entity text, p_target uuid, p_details jsonb)
returns void language sql security definer set search_path = '' as $$
  insert into public.admin_audit_logs (actor_id, actor_handle, action, entity, target_id, details)
  select id, handle, p_action, p_entity, p_target, p_details from public.profiles where id = auth.uid();
$$;

create function public.audit_admin_content() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  prior jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
  incoming jsonb := case when tg_op = 'DELETE' then '{}'::jsonb else to_jsonb(new) end;
  target uuid := coalesce(new.id, old.id);
  action_name text := lower(tg_op);
  fields jsonb;
begin
  if auth.uid() is not null then
    if tg_op = 'UPDATE' and prior->>'deleted_at' is null and incoming->>'deleted_at' is not null then
      action_name := 'delete';
    end if;
    select coalesce(jsonb_agg(case when k = 'flag_hash' then 'flag' else k end order by k),'[]'::jsonb)
      into fields from jsonb_object_keys(prior || incoming) as keys(k)
      where prior->k is distinct from incoming->k and k not in ('id', 'created_at');
    perform public.record_admin_action(action_name, tg_table_name, target,
      jsonb_build_object('label', coalesce(incoming->>'title', incoming->>'name', prior->>'title', prior->>'name'), 'fields', fields));
  end if;
  return null;
end;
$$;

create trigger audit_challenges after insert or update or delete on public.challenges for each row execute function public.audit_admin_content();
create trigger audit_writeups after insert or update or delete on public.writeups for each row execute function public.audit_admin_content();
create trigger audit_tools after insert or update or delete on public.tools for each row execute function public.audit_admin_content();
create trigger audit_announcements after insert or update or delete on public.announcements for each row execute function public.audit_admin_content();

create function public.notify_announcement() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if to_regprocedure('realtime.send(jsonb,text,text,boolean)') is not null then
    execute 'select realtime.send($1, $2, $3, $4)' using '{}'::jsonb, 'changed', 'nodex-announcements', false;
  end if;
  return null;
end;
$$;
revoke execute on function public.notify_announcement() from public, anon, authenticated;
create trigger broadcast_announcements after insert or update or delete on public.announcements
for each statement execute function public.notify_announcement();

create function public.clone_challenge(p_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare cloned uuid;
begin
  if not public.is_admin() then raise exception 'Permission denied' using errcode = '42501'; end if;
  insert into public.challenges (title, category, difficulty, points, description, hint, artifact_url, flag_hash, is_active)
  select left(title, 153) || ' (copy)', category, difficulty, points, description, hint, artifact_url, flag_hash, false
  from public.challenges where id = p_id and deleted_at is null returning id into cloned;
  if not found then raise exception 'Challenge not found' using errcode = 'P0002'; end if;
  update public.admin_audit_logs set action = 'clone', details = details || jsonb_build_object('source_id', p_id)
    where actor_id = auth.uid() and entity = 'challenges' and target_id = cloned and action = 'insert';
  return cloned;
end;
$$;

create function public.update_own_profile(p_handle text, p_full_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set handle = lower(btrim(p_handle)), full_name = btrim(p_full_name)
    where id = auth.uid() and account_status = 'active';
  if not found then raise exception 'Permission denied' using errcode = '42501'; end if;
end;
$$;

create function public.admin_operators(p_search text default '', p_status text default '', p_offset integer default 0)
returns table (id uuid, handle text, full_name text, email text, role text, bal integer, account_status text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Permission denied' using errcode = '42501'; end if;
  return query
    select p.id, p.handle, p.full_name, u.email::text, p.role, p.bal, p.account_status
    from public.profiles p join auth.users u on u.id = p.id
    where (coalesce(p_status, '') = '' or p.account_status = p_status)
      and (coalesce(p_search, '') = '' or strpos(lower(p.handle || ' ' || p.full_name || ' ' || coalesce(u.email, '')), lower(left(p_search, 120))) > 0)
    order by p.handle limit 26 offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

create function public.admin_operator_action(p_id uuid, p_action text, p_value text, p_reason text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare
  operator public.profiles%rowtype;
  reason text := btrim(coalesce(p_reason, ''));
  amount integer;
  challenge uuid;
  earned integer;
  details jsonb;
begin
  perform pg_advisory_xact_lock(831379);
  if not public.is_admin() then raise exception 'Permission denied' using errcode = '42501'; end if;
  select * into operator from public.profiles where id = p_id for update;
  if not found then raise exception 'Operator not found' using errcode = 'P0002'; end if;
  if p_action is null or p_action not in ('handle', 'role', 'status', 'balance', 'reset_solve') then
    raise exception 'Unknown action' using errcode = '22023';
  end if;
  if p_action in ('status', 'balance', 'reset_solve') and char_length(reason) not between 3 and 500 then
    raise exception 'A reason is required' using errcode = '22023';
  end if;
  if p_action = 'handle' then
    update public.profiles set handle = lower(btrim(p_value)) where id = p_id;
    details := jsonb_build_object('previous', operator.handle, 'value', lower(btrim(p_value)));
  elsif p_action = 'role' then
    if p_id = auth.uid() or p_value not in ('admin','member') then
      raise exception 'Invalid role change' using errcode = '42501';
    end if;
    update public.profiles set role = p_value where id = p_id;
    details := jsonb_build_object('previous', operator.role, 'value', p_value);
  elsif p_action = 'status' then
    if p_id = auth.uid() or p_value not in ('active','suspended','banned') then
      raise exception 'Invalid status change' using errcode = '42501';
    end if;
    update public.profiles set account_status = p_value where id = p_id;
    details := jsonb_build_object('previous', operator.account_status, 'value', p_value, 'reason', reason);
  elsif p_action = 'balance' then
    amount := p_value::integer;
    if amount is null or amount = 0 or amount not between -1000000 and 1000000 then
      raise exception 'Invalid BAL adjustment' using errcode = '22023';
    end if;
    update public.profiles set bal = bal + amount where id = p_id;
    details := jsonb_build_object('delta', amount, 'previous', operator.bal, 'value', operator.bal + amount, 'reason', reason);
  else
    challenge := p_value::uuid;
    delete from public.solves where user_id = p_id and challenge_id = challenge returning awarded_points into earned;
    if not found then raise exception 'Operator has no solve for this challenge' using errcode = 'P0002'; end if;
    amount := least(operator.bal, coalesce(earned, 0));
    update public.profiles set bal = bal - amount where id = p_id;
    details := jsonb_build_object('challenge_id', challenge, 'awarded_points', earned, 'delta', -amount, 'reason', reason);
  end if;
  perform public.record_admin_action(p_action, 'operators', p_id, details);
end;
$$;

create or replace function public.submit_flag(p_challenge_id uuid, p_flag text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  challenge public.challenges%rowtype;
  clean_flag text := btrim(p_flag, E' \t\r\n');
  correct boolean;
  inserted uuid;
  attempts integer;
  failures integer;
begin
  if member_id is null then raise exception 'Sign in required' using errcode = '42501'; end if;
  if clean_flag is null or char_length(clean_flag) not between 1 and 256 then return 'invalid'; end if;

  perform 1 from public.profiles where id = member_id and account_status = 'active' for update;
  if not found then return 'restricted'; end if;
  select * into challenge from public.challenges
    where id = p_challenge_id and is_active and deleted_at is null for share;
  if not found then return 'unavailable'; end if;

  select count(*), count(*) filter (where not is_correct) into attempts, failures from public.submissions
    where user_id = member_id and created_at > now() - interval '1 minute';
  if attempts >= 10 then
    insert into public.submission_limits (user_id, window_start, challenge_id)
      values (member_id, date_trunc('minute', now()), challenge.id)
    on conflict (user_id, window_start) do update set
      blocked_count = least(public.submission_limits.blocked_count, 2147483646) + 1,
      last_seen = now(), challenge_id = excluded.challenge_id;
    return 'rate_limited';
  end if;

  correct := encode(extensions.digest(clean_flag, 'sha256'), 'hex') = challenge.flag_hash;
  insert into public.submissions (user_id, challenge_id, is_correct, ip_or_meta)
    values (member_id, challenge.id, correct, jsonb_build_object('source', 'ctf', 'suspicious', not correct and failures >= 4));
  if not correct then return 'incorrect'; end if;

  insert into public.solves (user_id, challenge_id, awarded_points) values (member_id, challenge.id, challenge.points)
    on conflict (user_id, challenge_id) do nothing returning id into inserted;
  if inserted is null then return 'already_solved'; end if;
  update public.profiles set bal = bal + challenge.points where id = member_id;
  return 'accepted';
end;
$$;

create function public.admin_overview() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Permission denied' using errcode = '42501'; end if;
  return jsonb_build_object(
    'operators', (select count(*) from public.profiles),
    'active', (select count(*) from public.challenges where is_active and deleted_at is null),
    'solves', (select count(*) from public.solves),
    'submissions', (select count(*) from public.submissions),
    'success', (select count(*) from public.submissions where is_correct),
    'categories', (select coalesce(jsonb_object_agg(category, total), '{}') from
      (select category, count(*) as total from public.challenges where is_active and deleted_at is null group by category) buckets),
    'leaderboard', (select coalesce(jsonb_agg(to_jsonb(r) order by r.bal desc, r.handle), '[]') from (select * from public.leaderboard() limit 5) r),
    'activity', (select coalesce(jsonb_agg(to_jsonb(a) order by a.created_at desc), '[]')
      from (select s.id, s.created_at, coalesce(p.handle, 'Deleted operator') as handle, c.title,
            case when s.is_correct then 'Accepted' else 'Rejected' end as outcome
            from public.submissions s left join public.profiles p on p.id = s.user_id
            join public.challenges c on c.id = s.challenge_id order by s.created_at desc, s.id limit 10) a)
  );
end;
$$;

revoke execute on function public.set_member(uuid, text, integer),
  public.record_admin_action(text, text, uuid, jsonb), public.audit_admin_content(),
  public.clone_challenge(uuid), public.update_own_profile(text, text),
  public.admin_operators(text, text, integer), public.admin_operator_action(uuid, text, text, text),
  public.admin_overview() from public, anon, authenticated;
grant execute on function public.clone_challenge(uuid), public.update_own_profile(text, text),
  public.admin_operators(text, text, integer), public.admin_operator_action(uuid, text, text, text),
  public.admin_overview() to authenticated;

notify pgrst, 'reload schema';

commit;
