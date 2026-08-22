-- 001_core_schema.sql
-- Core tables for MathGenius

-- ─── Enum ───────────────────────────────────────────────────────────────────

create type public.app_role as enum ('student', 'teacher', 'admin');

-- ─── Profiles ───────────────────────────────────────────────────────────────

create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url  text,
  grade       text,
  locale      text not null default 'fr',
  blocked_at  timestamptz,           -- non-null → account suspended
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Auto-create a profile row on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── User roles ─────────────────────────────────────────────────────────────

create table public.user_roles (
  id      uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role    public.app_role not null,
  unique (user_id, role)
);

-- Canonical role check used in RLS policies
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  );
$$;

-- ─── Tutor threads & messages ───────────────────────────────────────────────

create table public.tutor_threads (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  title      text not null default '',
  lang       text not null default 'fr',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tutor_messages (
  id          uuid primary key default gen_random_uuid(),
  thread_id   uuid not null references public.tutor_threads(id) on delete cascade,
  role        text not null check (role in ('user', 'assistant')),
  parts       jsonb not null,           -- UIMessage.parts
  is_exercise boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ─── Exercises ──────────────────────────────────────────────────────────────

create table public.exercises (
  id            uuid primary key default gen_random_uuid(),
  thread_id     uuid references public.tutor_threads(id) on delete set null,
  author_id     uuid references auth.users(id),
  topic         text,
  difficulty    smallint,
  statement_md  text not null,
  solution_md   text,
  created_at    timestamptz not null default now()
);

create table public.exercise_attempts (
  id            uuid primary key default gen_random_uuid(),
  exercise_id   uuid not null references public.exercises(id) on delete cascade,
  student_id    uuid not null references auth.users(id) on delete cascade,
  answer_md     text,
  is_correct    boolean,
  ai_feedback_md text,
  created_at    timestamptz not null default now()
);

-- ─── Classes ────────────────────────────────────────────────────────────────

create table public.classes (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  invite_code text unique,
  created_at  timestamptz not null default now()
);

create table public.class_members (
  class_id   uuid references public.classes(id) on delete cascade,
  student_id uuid references auth.users(id) on delete cascade,
  joined_at  timestamptz not null default now(),
  primary key (class_id, student_id)
);

-- ─── Assignments ────────────────────────────────────────────────────────────

create table public.assignments (
  id           uuid primary key default gen_random_uuid(),
  class_id     uuid not null references public.classes(id) on delete cascade,
  title        text not null,
  due_at       timestamptz,
  exercise_ids uuid[] not null default '{}',
  published    boolean not null default false,
  created_at   timestamptz not null default now()
);

-- ─── Meetings ───────────────────────────────────────────────────────────────

create table public.meetings (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid references public.classes(id) on delete cascade,
  teacher_id uuid not null references auth.users(id),
  title      text not null default '',
  starts_at  timestamptz not null,
  ends_at    timestamptz,
  join_url   text,
  created_at timestamptz not null default now()
);

-- ─── Progress events ────────────────────────────────────────────────────────

create table public.progress_events (
  id         bigserial primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  kind       text not null,   -- 'lesson_completed','exercise_solved','tutor_message','practice_generated'
  metadata   jsonb,
  created_at timestamptz not null default now()
);

-- ─── Reports (admin inbox) ─────────────────────────────────────────────────

create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  from_user   uuid references auth.users(id) on delete set null,
  from_name   text not null,
  from_email  text not null,
  from_role   text not null check (from_role in ('student', 'teacher')),
  subject     text not null,
  message     text not null,
  read        boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ─── Message feedback ──────────────────────────────────────────────────────

create table public.message_feedback (
  id          uuid primary key default gen_random_uuid(),
  message_id  uuid not null references public.tutor_messages(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  rating      text not null check (rating in ('thumbs_up', 'thumbs_down')),
  comment     text,
  created_at  timestamptz not null default now(),
  unique (message_id, user_id)
);
