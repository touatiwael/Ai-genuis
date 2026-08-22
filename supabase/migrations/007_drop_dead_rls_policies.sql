-- 007_drop_dead_rls_policies.sql
--
-- Context: after the Clerk migration (005) the app authenticates via Clerk and
-- talks to Postgres exclusively through server functions using the service_role
-- key, which BYPASSES RLS. Every policy defined in 002_rls_policies.sql and
-- 004_storage.sql keys on `auth.uid()`, which is always NULL under Clerk, so those
-- policies can never evaluate true. They enforce nothing and falsely imply that
-- row-level protection exists.
--
-- This migration removes those dead policies while KEEPING RLS ENABLED on every
-- table. With RLS enabled and no policies, any non-service_role client (e.g. an
-- accidental publishable-key query from the browser) is denied by default — the
-- intended defense-in-depth. Tenant isolation itself is enforced in application
-- code (see src/integrations/supabase/scoped.server.ts).

-- 1. Drop the dead auth.uid()/has_role policies from 002_rls_policies.sql, scoped
--    to the specific application tables this migration owns. We deliberately do NOT
--    blanket-drop every policy in schema `public`: a future migration (or a move to
--    native third-party auth) may add legitimate policies, and a `supabase db reset`
--    replays this file — a blanket sweep would silently remove them.
do $$
declare
  tbl text;
  pol record;
  owned_tables text[] := array[
    'profiles', 'user_roles', 'tutor_threads', 'tutor_messages', 'exercises',
    'exercise_attempts', 'classes', 'class_members', 'assignments', 'meetings',
    'progress_events', 'reports', 'message_feedback', 'lessons', 'lesson_materials'
  ];
begin
  foreach tbl in array owned_tables loop
    for pol in
      select policyname
      from pg_policies
      where schemaname = 'public' and tablename = tbl
    loop
      execute format('drop policy if exists %I on public.%I', pol.policyname, tbl);
    end loop;
  end loop;
end $$;

-- 2. Drop the storage.objects policies created in 004_storage.sql. Note that
--    005 attempted to drop these but referenced different policy names, so the
--    originals may still exist. Drop by their actual 004 names.
drop policy if exists "Users can upload attachments"        on storage.objects;
drop policy if exists "Users can read their own attachments" on storage.objects;
drop policy if exists "Users can delete their own attachments" on storage.objects;
-- Also drop the (possibly-created) names referenced by 005, for completeness.
drop policy if exists "Authenticated users can upload attachments" on storage.objects;
drop policy if exists "Users can update their own attachments" on storage.objects;

-- 3. Re-assert RLS is ENABLED (deny-by-default) on every application table.
--    RLS is intentionally left ON: service_role bypasses it, and any other role
--    is denied because no policies remain. Each table is guarded with to_regclass
--    so this migration does not abort if an earlier migration (e.g. 006_content,
--    which creates lessons/lesson_materials) has not been applied in this environment.
do $$
declare
  tbl text;
  owned_tables text[] := array[
    'profiles', 'user_roles', 'tutor_threads', 'tutor_messages', 'exercises',
    'exercise_attempts', 'classes', 'class_members', 'assignments', 'meetings',
    'progress_events', 'reports', 'message_feedback', 'lessons', 'lesson_materials'
  ];
begin
  foreach tbl in array owned_tables loop
    if to_regclass('public.' || tbl) is not null then
      execute format('alter table public.%I enable row level security', tbl);
    end if;
  end loop;
end $$;

comment on schema public is
  'Clerk-authenticated app. Access is via server functions using service_role; '
  'RLS is enabled deny-by-default as defense-in-depth. Do not add auth.uid()-based '
  'policies unless native third-party auth is adopted.';
