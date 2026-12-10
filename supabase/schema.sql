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

insert into public.challenges (id, title, category, difficulty, points, description, hint, flag_hash, is_active) values
  ('346f1386-3ed2-43f5-a114-000000000001', 'Parameterized Query Review', 'Web', 'Easy', 80, 'The query uses bound parameters. Identify the second bound value and put it inside NODEX{…}.

Practice artifact:
SELECT id FROM club_sessions WHERE term = $1 AND room = $2;
$1 = autumn
$2 is stored as Base64: bm9ydGhfbGFi', 'Match the numbered placeholders to the parameter labels.', 'cc4c58005380fffe6fb2642b04ef9ac86ea6e8b3d7a43c46585ff6d5ba1a1cff', true),
  ('346f1386-3ed2-43f5-a114-000000000002', 'Rendering Context Review', 'Web', 'Medium', 120, 'The renderer inserts untrusted data as text. Reconstruct the exact displayed label and put it inside NODEX{…}.

Practice artifact:
GET https://training.nodex.invalid/preview?label=render%5Fas%5Ftext
Renderer: labelElement.textContent = decodedLabel;', 'Decode the URL-encoded value, then preserve the underscore.', '911ac6fc5a36ee0a54df0c34ff83defb13516755a7a3e1c618d3dd138d842892', true),
  ('346f1386-3ed2-43f5-a114-000000000003', 'Single-Byte XOR Notebook', 'Crypto', 'Medium', 130, 'Undo the single-byte XOR. Wrap the recovered lowercase text in NODEX{…}.

Practice artifact:
Key (hex): 2a
Ciphertext (hex): 44 43 4d 42 5e 75 59 42 43 4c 5e', 'XOR every ciphertext byte with the provided hex byte, then read ASCII.', 'f59302f4d1a554636a21ba5324cbd51204e49b9d387eb823727abed0a68b186c', true),
  ('346f1386-3ed2-43f5-a114-000000000004', 'Textbook RSA Worksheet', 'Crypto', 'Medium', 160, 'Recover the plaintext integer from this tiny textbook RSA sample. Submit the decimal integer inside NODEX{…}.

Practice artifact:
p=11  q=17  n=187  e=7  c=15', 'Compute φ(n) from p and q. Find the inverse of e modulo φ(n), then calculate c^d mod n.', '69d088748227c346f0dd65fc610c8a36a6795a3915b73eab132a3dd646a60bc4', true),
  ('346f1386-3ed2-43f5-a114-000000000005', 'Trace Correlation', 'Forensics', 'Easy', 100, 'Match the request that returned 206 to its trace ID and submit that ID inside NODEX{…}.

Practice artifact:
TCP FLOW 192.0.2.44 → 198.51.100.12
seq=014 GET /handbook.pdf trace=imprint_14
seq=019 GET /index.html trace=beacon_19
seq=019 status=200
seq=014 status=206', 'Join the two records on their sequence number.', 'a889f5ef05d4e9a16d9167b56ad86f172c4bb997d9e146b49361df90ac2ed491', true),
  ('346f1386-3ed2-43f5-a114-000000000006', 'Preserved Image Metadata', 'Forensics', 'Medium', 130, 'Use the report to find the original capture timestamp, then submit the UTC hour and minute as HHMM inside NODEX{…}.

Practice artifact:
DateTimeOriginal: 2026:03:08 21:34:19
OffsetTimeOriginal: +05:00
ModifyDate: 2026:03:09 04:12:04+05:00', 'Use DateTimeOriginal and OffsetTimeOriginal. Ignore the later modification time.', 'c702b0397e92ca1f2bc43c0682c7759889ed28d67976dc2cc31d1dca0ed7a748', true),
  ('346f1386-3ed2-43f5-a114-000000000007', 'Library Alias Trail', 'OSINT', 'Easy', 80, 'Link the archived listing to the matching directory row. Submit the building alias inside NODEX{…}.

Practice artifact:
Archive: https://archive.nodex.invalid/events/spring?site=B17
Reference directory:
B04 East Hall east_hall
B17 Meridian Annex meridian_annex
B22 Archive House archive_house', 'Use the original listing code, then lowercase the alias.', '3e02550abacc4b8d5f03c3c31d28915e4628df896e0b14ef263ea8478f21ced1', true),
  ('346f1386-3ed2-43f5-a114-000000000008', 'Observation Coordinates', 'OSINT', 'Medium', 110, 'Match the latitude and longitude to a listed site. Use its slug inside NODEX{…}.

Practice artifact:
Observation: 41.31 N, 69.28 E
Gazetteer extract:
41.31, -69.28 | west_point
41.31, 69.28  | observatory_east
69.28, 41.31  | ridge_station', 'Keep latitude first and use the signs to distinguish east and west.', 'bb926c1944452e6a37396ee10df485b5318b74f1a528343dcc870045eda12e9e', true),
  ('346f1386-3ed2-43f5-a114-000000000009', 'Length-Prefixed String', 'Reverse', 'Easy', 100, 'Interpret the first byte as a length. Decode that many bytes after the prefix and put the text inside NODEX{…}.

Practice artifact:
read_u8 length
read_ascii length
.rodata: 08 6b 65 79 66 72 61 6d 65 00 ff 00', 'The last three bytes are padding and excluded from the length.', '5b06d3d32710a7c150e1ef6a36c03fd239944a4e388a30cea544fda063a0dd3d', true),
  ('346f1386-3ed2-43f5-a114-00000000000a', 'Little-Endian Checksum Register', 'Reverse', 'Medium', 150, 'Recover a 32-bit value from the bytes at offset 0x04. Submit eight lowercase hexadecimal digits inside NODEX{…}.

Practice artifact:
Offset   Bytes
0000     4e 44 58 01
0004     2b 1a 00 7c
0008     ff 00 00 ff', 'The byte at offset 0x04 is the least significant byte.', '857c4f6577aec81366ff3f13a859d22845e5ff4a404e4e1da26078abcdb8df31', true)
on conflict (id) do nothing;

insert into public.writeups (id, title, challenge_title, category, content, published) values
  ('346f1386-3ed2-43f5-a114-000000000065', 'Review a web query for SQL injection', 'Parameterized Query Review', 'Web', '1. Trace the request fields into the query builder. Mark each call that constructs SQL and each place that binds a parameter.
2. Compare the statement shape across several ordinary inputs. The SQL text stays constant while the values sent separately to the database change.
3. Use a bound parameter for each dynamic value. For identifiers such as sort keys that cannot be bound, map the incoming choice to a fixed allowlist.
4. In a regression test, pass a regular name containing an apostrophe such as `O''Neil`. Assert it is matched literally, the results stay scoped to the member, and no database exception reaches the response.

- **Bound values:** The driver receives SQL and parameter values separately.
- **Controlled identifiers:** An allowlist maps public options to fixed identifiers.', true),
  ('346f1386-3ed2-43f5-a114-000000000066', 'Prevent XSS at a text output boundary', 'Rendering Context Review', 'Web', '1. Follow the label from URL decoding to the point where it reaches the page. Identify its output context as text, attribute, URL, or markup.
2. For a plain label, render a normal React text child or assign `textContent`. Keep user-controlled strings out of HTML parsing APIs.
3. Add a regression fixture with ordinary punctuation, for example `Research & Development <draft>`. Assert the DOM contains one text node with the expected characters and no extra elements.
4. If the product supports rich content, put it on a separate rendering path with an allowlist sanitizer, reject unsafe URL schemes, and test the sanitizer configuration. Use a content security policy as another defensive layer.', true),
  ('346f1386-3ed2-43f5-a114-000000000067', 'Work through small RSA by hand', 'Textbook RSA Worksheet', 'Crypto', '1. In a scratch worksheet, start with toy primes 5 and 11. Compute the modulus as their product and the totient as (5 − 1) × (11 − 1).
2. For public exponent 3, find a private exponent whose product with 3 leaves remainder 1 modulo the totient.
3. Encode a small integer such as 2. Raise it to the public exponent and reduce modulo the modulus. Recover the integer by exponentiating the ciphertext with the private exponent and reducing again. Modular exponentiation keeps the intermediate values small.
4. Repeat with the CTF worksheet. For real systems use a vetted protocol and library with modern padding such as RSA-OAEP. Small primes and raw textbook RSA are practice material.', true),
  ('346f1386-3ed2-43f5-a114-000000000068', 'Decode and validate single-byte XOR', 'Single-Byte XOR Notebook', 'Crypto', '1. Split the report into a list of two-digit hex bytes. Confirm the key is also one byte.
2. Apply XOR to each byte using that same key. For example, `0x4b XOR 0x2a = 0x61`.
3. Interpret the output as ASCII. Preserve underscores and letter case exactly.
4. XOR the recovered bytes again to reproduce the original hex. This round trip checks for transcription errors. Reusing a one-byte key is unsuitable for confidentiality.', true),
  ('346f1386-3ed2-43f5-a114-000000000069', 'Correlate packet and application logs', 'Trace Correlation', 'Forensics', '1. Preserve the original capture and export a working copy. Record the capture source and time zone.
2. Identify the relevant flow by endpoint pair and protocol. Keep request and response directions separate.
3. Join related records with the sequence identifier. A 206 response indicates a partial transfer. Record the response status and trace ID together, then verify each came from the same request.
4. Compare your conclusion with the application log where available. Record missing frames explicitly instead of filling gaps with assumptions.', true),
  ('346f1386-3ed2-43f5-a114-00000000006a', 'Normalize original capture metadata', 'Preserved Image Metadata', 'Forensics', '1. Extract metadata from a working copy using an EXIF reader or use the provided report. Preserve the image and its hash.
2. Prefer DateTimeOriginal for the stated capture time. Pair it with OffsetTimeOriginal if present. File modification time measures a different event.
3. Convert the timestamp to UTC. For a positive offset, subtract it and roll the date backward if the result crosses midnight.
4. Record the original and normalized timestamps side by side. Treat metadata as a claim and corroborate it with independent records when accuracy matters.', true)
on conflict (id) do nothing;

insert into public.tools (name, description, url) values
  ('dCode', 'Encoding, decoding, and classical cipher reference.', 'https://www.dcode.fr/'),
  ('URL Decoder', 'Decode percent-encoded text in a browser.', 'https://www.urldecoder.org/'),
  ('OpenStreetMap', 'Map and coordinate reference for open-source research.', 'https://www.openstreetmap.org/')
on conflict (url) do nothing;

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
