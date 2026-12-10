begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9_]{3,24}$'),
  full_name text not null check (char_length(full_name) between 1 and 100),
  role text not null default 'member' check (role in ('member', 'admin')),
  bal integer not null default 0 check (bal >= 0),
  created_at timestamptz not null default now()
);

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  category text not null check (category in ('Web', 'Crypto', 'Forensics', 'Reverse', 'Pwn', 'OSINT')),
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  points integer not null check (points between 1 and 100000),
  description text not null check (char_length(description) between 1 and 10000),
  hint text not null default '' check (char_length(hint) <= 2000),
  artifact_url text check (char_length(artifact_url) <= 2048
    and (artifact_url ~ '^https?://[^[:space:]]+$' or artifact_url ~ '^/artifacts/[a-z0-9-]+[.]txt$')),
  flag_hash text not null check (flag_hash ~ '^[a-f0-9]{64}$'),
  is_active boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.solves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  challenge_id uuid not null references public.challenges,
  solved_at timestamptz not null default now(),
  unique (user_id, challenge_id)
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete set null,
  challenge_id uuid not null references public.challenges,
  submitted_flag text check (char_length(submitted_flag) <= 256),
  is_correct boolean not null,
  ip_or_meta jsonb not null default '{"source":"ctf"}',
  created_at timestamptz not null default now()
);

create table public.writeups (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  challenge_title text not null check (char_length(challenge_title) between 1 and 160),
  category text not null check (category in ('Web', 'Crypto', 'Forensics', 'Reverse', 'Pwn', 'OSINT')),
  author_id uuid references public.profiles on delete set null,
  content text not null check (char_length(content) between 1 and 30000),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(message) between 1 and 600),
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.tools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  collection text not null default 'online' check (collection in ('online', 'kali')),
  url text not null unique check (url ~ '^https?://[^[:space:]]+$')
);

create index on public.submissions (user_id, created_at desc);
create index on public.submissions (created_at desc) where not is_correct;
create index on public.profiles (bal desc, handle);

create function public.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, handle, full_name)
  values (
    new.id,
    coalesce(nullif(lower(trim(new.raw_user_meta_data->>'handle')), ''), 'member_' || left(replace(new.id::text, '-', ''), 17)),
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), 'Nodex member')
  );
  return new;
end;
$$;
create trigger nodex_create_profile after insert on auth.users
for each row execute function public.create_profile();

insert into public.profiles (id, handle, full_name)
select id, 'member_' || left(replace(id::text, '-', ''), 17), 'Nodex member' from auth.users;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create function public.leaderboard()
returns table (handle text, bal integer, solved bigint)
language sql stable security definer set search_path = '' as $$
  select p.handle, p.bal, (select count(*) from public.solves where user_id = p.id)
  from public.profiles p join auth.users u on u.id = p.id
  where u.email_confirmed_at is not null
  order by p.bal desc, p.handle
  limit 100;
$$;

create function public.set_member(p_id uuid, p_role text, p_bal_delta integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(831379);
  if not public.is_admin() or (p_id = auth.uid() and p_role = 'member') then
    raise exception 'Permission denied' using errcode = '42501';
  end if;
  if (p_role is null) = (p_bal_delta is null) then
    raise exception 'Provide a role or a BAL adjustment';
  end if;
  update public.profiles
    set role = coalesce(p_role, role), bal = bal + coalesce(p_bal_delta, 0)
    where id = p_id;
end;
$$;

create function public.submit_flag(p_challenge_id uuid, p_flag text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  challenge public.challenges%rowtype;
  clean_flag text := btrim(p_flag, E' \t\r\n');
  correct boolean;
  inserted uuid;
begin
  if member_id is null then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  if clean_flag is null or char_length(clean_flag) not between 1 and 256 then
    return 'invalid';
  end if;

  perform 1 from public.profiles where id = member_id for update;
  if not found then
    return 'unavailable';
  end if;
  select * into challenge from public.challenges
    where id = p_challenge_id and is_active and deleted_at is null for share;
  if not found then
    return 'unavailable';
  end if;

  if (select count(*) from public.submissions
      where user_id = member_id and created_at > now() - interval '1 minute') >= 10 then
    return 'rate_limited';
  end if;

  correct := encode(extensions.digest(clean_flag, 'sha256'), 'hex') = challenge.flag_hash;
  insert into public.submissions (user_id, challenge_id, submitted_flag, is_correct)
    values (member_id, challenge.id, case when not correct then clean_flag end, correct);
  if not correct then
    return 'incorrect';
  end if;

  insert into public.solves (user_id, challenge_id) values (member_id, challenge.id)
    on conflict (user_id, challenge_id) do nothing returning id into inserted;
  if inserted is null then
    return 'already_solved';
  end if;
  update public.profiles set bal = bal + challenge.points where id = member_id;
  return 'accepted';
end;
$$;

alter table public.profiles enable row level security;
alter table public.challenges enable row level security;
alter table public.solves enable row level security;
alter table public.submissions enable row level security;
alter table public.writeups enable row level security;
alter table public.announcements enable row level security;
alter table public.tools enable row level security;

revoke all on public.profiles, public.challenges, public.solves, public.submissions,
  public.writeups, public.announcements, public.tools from public, anon, authenticated;
grant select on public.profiles, public.solves, public.submissions to authenticated;
grant select (id, title, category, difficulty, points, description, hint, artifact_url, is_active, deleted_at, created_at)
  on public.challenges to anon, authenticated;
grant insert (title, category, difficulty, points, description, hint, artifact_url, flag_hash, is_active)
  on public.challenges to authenticated;
grant update (title, category, difficulty, points, description, hint, artifact_url, flag_hash, is_active, deleted_at)
  on public.challenges to authenticated;
grant select on public.writeups, public.announcements, public.tools to anon, authenticated;
grant insert (title, challenge_title, category, author_id, content, published) on public.writeups to authenticated;
grant update (title, challenge_title, category, content, published) on public.writeups to authenticated;
grant insert (message, is_active), update (message, is_active) on public.announcements to authenticated;
grant delete on public.writeups, public.announcements to authenticated;

create policy profile_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy solve_read on public.solves for select to authenticated using (user_id = (select auth.uid()));
create policy failed_submission_read on public.submissions for select to authenticated
  using (not is_correct and (select public.is_admin()));
create policy challenge_read on public.challenges for select
  using ((is_active and deleted_at is null) or (select public.is_admin()));
create policy challenge_create on public.challenges for insert to authenticated with check ((select public.is_admin()));
create policy challenge_update on public.challenges for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy writeup_read on public.writeups for select using (published or (select public.is_admin()));
create policy writeup_create on public.writeups for insert to authenticated
  with check ((select public.is_admin()) and author_id = (select auth.uid()));
create policy writeup_update on public.writeups for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy writeup_delete on public.writeups for delete to authenticated using ((select public.is_admin()));
create policy announcement_read on public.announcements for select using (is_active or (select public.is_admin()));
create policy announcement_manage on public.announcements for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy tool_read on public.tools for select using (true);

revoke execute on function public.create_profile(), public.is_admin(), public.leaderboard(),
  public.set_member(uuid, text, integer), public.submit_flag(uuid, text) from public, anon, authenticated;
grant execute on function public.is_admin(), public.leaderboard() to anon, authenticated;
grant execute on function public.set_member(uuid, text, integer), public.submit_flag(uuid, text) to authenticated;

insert into public.challenges (title, category, difficulty, points, description, hint, artifact_url, flag_hash, is_active) values
  ('Web Exploitation & Hidden Cookie Vault', 'Web', 'Easy', 100, 'Inspect a captured browser response and recover its training marker.', 'Look for the lab_marker cookie in the offline report.', '/artifacts/cookie-report.txt', '888250a06488fde5952b89930ca1541b02b3465166ed2d26ee44088c1589ee86', true),
  ('Binary Analysis & GDB Reversing', 'Reverse', 'Hard', 250, 'Recover the challenge marker from an offline binary strings report.', 'Interpret the marker bytes as ASCII.', '/artifacts/binary-strings.txt', 'c7daf771f3f81cc37beeb8f3b5e50b8d11598e0d3b4b6ca6367e3b2e72ff8ff6', true),
  ('RSA Cryptography & Triple Base', 'Crypto', 'Medium', 150, 'Recover a flag that was encoded in Base64 three times.', 'Decode one layer at a time.', '/artifacts/triple-base.txt', 'f93a1e295a7fc90a2814350ea5dd359fa58bd205d1d52ddeb3b983a156434794', true),
  ('Network Packet Forensics & PCAP Stream', 'Forensics', 'Medium', 200, 'Find the training marker in a synthetic packet capture report.', 'Read the HTTP request headers and decode the marker.', '/artifacts/packet-report.txt', 'cdad48a854d09d44b074a325554dee781079181f346fc4b9d674677f07a97a20', true),
  ('OSINT Target Coordinates & Metadata', 'OSINT', 'Easy', 120, 'Identify the city from the coordinates in an offline EXIF report.', 'Use the answer format in the report.', '/artifacts/metadata-report.txt', 'd1397262416f63ecc104ff37c4727350acfc0e0735803280b6ad05777f3274ee', true);

insert into public.tools (name, description, url) values
  ('Cryptii', 'Matnlarni Base64, Hex va boshqa formatlarga o''zgartirish/deshifrlash', 'https://cryptii.com/pipes/'),
  ('CyberChef', 'Kiberxavfsizlik uchun Shveytsariya pichog''i (Barcha formatlar)', 'https://cyberchef.io/'),
  ('CrackStation', 'MD5, SHA1 va boshqa hesh (hash) parollarni buzish uchun katta baza', 'https://crackstation.net/'),
  ('IP Location', 'IP manzil orqali davlat, shahar va provayderni aniqlash (OSINT)', 'https://iplocation.io/ip'),
  ('Wayback Machine', 'O''chib ketgan yoki eski saytlarning o''tmishdagi holatini ko''rish', 'https://web.archive.org/'),
  ('VirusTotal', 'Fayllar va URL manzillarni 70+ xil antiviruslarda tekshirish', 'https://www.virustotal.com/'),
  ('Exploit-DB', 'Eng so''nggi xakerlik kodlari (eksploitlar) va zaifliklar bazasi', 'https://www.exploit-db.com/');

insert into public.tools (name, description, url, collection) values
  ('Nmap', 'Network inventory and service discovery reference.', 'https://www.kali.org/tools/nmap/', 'kali'),
  ('Wireshark / TShark', 'Packet capture and network protocol analysis.', 'https://www.kali.org/tools/wireshark/', 'kali'),
  ('Sqlmap', 'Reference for SQL injection assessment in authorized training.', 'https://www.kali.org/tools/sqlmap/', 'kali'),
  ('Metasploit Framework', 'Reference for penetration testing and lab validation.', 'https://www.kali.org/tools/metasploit-framework/', 'kali'),
  ('Aircrack-ng', 'Wireless network security auditing reference.', 'https://www.kali.org/tools/aircrack-ng/', 'kali'),
  ('Gobuster', 'Web content discovery reference.', 'https://www.kali.org/tools/gobuster/', 'kali'),
  ('John the Ripper', 'Password-strength auditing reference.', 'https://www.kali.org/tools/john/', 'kali'),
  ('Hydra', 'Authentication auditing reference for authorized labs.', 'https://www.kali.org/tools/hydra/', 'kali');

commit;
