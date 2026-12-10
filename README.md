# Nodex Security Club

Next.js App Router with Supabase Auth and Postgres.

## Local setup

1. Run `npm ci`.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from the Supabase project. `SUPABASE_SERVICE_ROLE_KEY` is reserved for server-only maintenance. Milestone 1 uses authenticated RLS and RPC calls and does not require this key at runtime.
3. Run `supabase/schema.sql` once in the Supabase SQL Editor on a project without a Nodex schema. It creates and seeds the schema in a single transaction.
4. In Supabase Auth URL Configuration, set the canonical Site URL and allow the exact confirmation callback URLs, including `http://localhost:3000/auth/callback` for local use and `https://YOUR-DOMAIN/auth/callback` for production. With email confirmation enabled, open the link in the same browser where registration started.
5. Run `npm run dev`.

## First admin

Register and confirm the first admin account, then use the Supabase SQL Editor to assign its role. Replace the sample handle with the verified handle of that account.

```sql
update public.profiles
set role = 'admin'
where handle = 'your_verified_handle'
returning handle, role;
```

Use the dashboard to manage challenges, write-ups, announcements, roles, BAL adjustments, and failed submissions. Deleting a challenge removes it from the public and management views while preserving its solve and audit history. Admin logs show submission outcomes and moderation signals without exposing submitted flag text.

The five seed challenges keep their original answers for compatibility. Those answers were previously published. Replace their flags and linked practice reports before using them for a scored event. Rotate any old demo admin passwords reused elsewhere.

## Vercel

Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the intended deployment environments. If you set the reserved `SUPABASE_SERVICE_ROLE_KEY`, set it as a sensitive server-only variable, without the `NEXT_PUBLIC_` prefix. Add each intended deployed domain's `/auth/callback` to the Supabase Auth allowlist and redeploy after configuring the environment.

## Expanded training dataset

Existing Nodex projects should run `supabase/migrations/20261210000000_restore_training_dataset.sql` once in the Supabase SQL Editor or apply it with their usual migration workflow. Fresh projects get the same dataset from `supabase/schema.sql`. The migration is safe to rerun and preserves earlier challenges, solves, BAL, and edits to seeded records.

To include an inline lab artifact in the admin editor, put it after a blank line and a line reading `Practice artifact:` in the challenge description. The challenge modal presents that block separately.

## Command Center upgrade

Existing databases should apply `supabase/migrations/20261210010000_admin_command_center.sql` once, after the expanded training dataset migration, before using the new admin modules. Fresh databases get both with `supabase/schema.sql`. The upgrade preserves profiles, content, scores and solves. It replaces the old points/role RPC with audited moderation actions.

Admin telemetry refreshes every 10 seconds while visible. Broadcasts signal open homepages through Supabase Realtime when available, with a 15-second polling fallback. Operator bans and suspensions apply to Nodex and block scoring and profile edits, including for existing sessions. Resetting a newer solve reverses its recorded award up to the operator’s current BAL. Older solves lack historical award amounts and can be paired with a separate, reasoned BAL adjustment.

Challenge descriptions support Markdown. Use the separate artifact snippet field in the admin editor for inline practice evidence.
