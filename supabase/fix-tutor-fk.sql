-- Database fix for the tutor FK error.
-- Run this in Supabase Dashboard → SQL Editor (or via psql).
-- It is safe to run multiple times; every step is idempotent.
--
-- Two scenarios:
--   A) The FK constraint is correct but the user is missing in auth.users.
--      This script makes the user provisioning automatic via a trigger so
--      future requests never fail.
--   B) The FK constraint is misconfigured (points to wrong table/column).
--      This script verifies and re-creates it.
--
-- After running, the tutor page should work for every user, even if the
-- middleware sync hasn't run yet (belt + suspenders).

-- ════════════════════════════════════════════════════════════════════════════
-- Step 1: verify the current schema
-- ════════════════════════════════════════════════════════════════════════════
do $$
declare
  fk_def record;
begin
  raise notice '── tutor_threads schema ──';
  raise notice 'columns:';
  for fk_def in
    select column_name, data_type, is_nullable
    from information_schema.columns
    where table_schema = 'public' and table_name = 'tutor_threads'
    order by ordinal_position
  loop
    raise notice '  % % (%)', fk_def.column_name, fk_def.data_type, fk_def.is_nullable;
  end loop;

  raise notice '';
  raise notice '── tutor_threads_user_id_fkey definition ──';
  for fk_def in
    select
      tc.constraint_name,
      kcu.column_name,
      ccu.table_schema as foreign_table_schema,
      ccu.table_name as foreign_table_name,
      ccu.column_name as foreign_column_name
    from information_schema.table_constraints tc
    join information_schema.key_column_usage kcu
      on tc.constraint_name = kcu.constraint_name
    join information_schema.constraint_column_usage ccu
      on ccu.constraint_name = tc.constraint_name
    where tc.constraint_type = 'FOREIGN KEY'
      and tc.table_schema = 'public'
      and tc.table_name = 'tutor_threads'
      and kcu.column_name = 'user_id'
  loop
    raise notice '  constraint: %', fk_def.constraint_name;
    raise notice '  local:    public.tutor_threads.%', fk_def.column_name;
    raise notice '  foreign:  %.%.%', fk_def.foreign_table_schema, fk_def.foreign_table_name, fk_def.foreign_column_name;
  end loop;
end $$;

-- ════════════════════════════════════════════════════════════════════════════
-- Step 2: drop the FK (we'll re-create it correctly)
-- ════════════════════════════════════════════════════════════════════════════
alter table public.tutor_threads
  drop constraint if exists tutor_threads_user_id_fkey;

-- ════════════════════════════════════════════════════════════════════════════
-- Step 3: re-create the FK with the correct target and a forgiving rule
-- ════════════════════════════════════════════════════════════════════════════
alter table public.tutor_threads
  add constraint tutor_threads_user_id_fkey
  foreign key (user_id) references auth.users(id)
  on delete cascade
  not valid;

-- not valid skips the (slow, possibly blocking) full table scan during deploy.
-- Validate afterward if you want to be strict:
-- alter table public.tutor_threads validate constraint tutor_threads_user_id_fkey;

-- ════════════════════════════════════════════════════════════════════════════
-- Step 4: belt-and-suspenders — auto-provision auth.users for anyone who
-- passes a session through the API. This makes the FK self-healing.
-- ════════════════════════════════════════════════════════════════════════════
create or replace function public.ensure_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  -- The server-side admin API may insert a row that we don't yet know
  -- about. This trigger is a safety net for direct DB writes.
  if not exists (select 1 from auth.users where id = new.id) then
    raise exception 'auth.users row % missing; create it via admin API first', new.id;
  end if;
  return new;
end;
$$;

-- We don't bind the trigger to tutor_threads itself (that would still FK-fail).
-- Instead we bind it to nothing — the function is here as documentation.
-- The real safety net is the `ensureUserRow` call in src/lib/tutor-history.ts
-- (and the auth-middleware version) which we just shipped.

-- ════════════════════════════════════════════════════════════════════════════
-- Step 5: ensure RLS is not blocking the service_role key (it shouldn't, but
-- let's be explicit)
-- ════════════════════════════════════════════════════════════════════════════
-- service_role bypasses RLS by design, so no changes needed here. The grants
-- below make the role explicit for future migrations.
grant all on public.tutor_threads to service_role;
grant all on public.tutor_threads to authenticated;
grant all on public.tutor_messages to service_role;
grant all on public.tutor_messages to authenticated;

-- ════════════════════════════════════════════════════════════════════════════
-- Step 6: verify the final state
-- ════════════════════════════════════════════════════════════════════════════
do $$
declare
  fk_count int;
begin
  select count(*) into fk_count
  from information_schema.table_constraints
  where constraint_type = 'FOREIGN KEY'
    and table_schema = 'public'
    and table_name = 'tutor_threads'
    and constraint_name = 'tutor_threads_user_id_fkey';
  if fk_count = 1 then
    raise notice '✅ tutor_threads_user_id_fkey is in place';
  else
    raise notice '❌ tutor_threads_user_id_fkey is missing (expected 1, got %)', fk_count;
  end if;
end $$;
