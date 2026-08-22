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


-- 002_rls_policies.sql
-- Row-Level Security policies for every table

-- ═══════════════════════════════════════════════════════════════════════════
-- GRANTs
-- ═══════════════════════════════════════════════════════════════════════════

grant usage on schema public to authenticated, service_role;

grant select, insert, update         on public.profiles          to authenticated;
grant select, insert, delete         on public.user_roles         to authenticated;
grant select, insert, update, delete on public.tutor_threads      to authenticated;
grant select, insert, update, delete on public.tutor_messages     to authenticated;
grant select, insert, update, delete on public.exercises          to authenticated;
grant select, insert                 on public.exercise_attempts  to authenticated;
grant select, insert, update, delete on public.classes            to authenticated;
grant select, insert, delete         on public.class_members      to authenticated;
grant select, insert, update, delete on public.assignments        to authenticated;
grant select, insert, update, delete on public.meetings           to authenticated;
grant select, insert                 on public.progress_events    to authenticated;
grant select, insert, update         on public.reports            to authenticated;
grant select, insert, update         on public.message_feedback   to authenticated;

-- service_role gets all (for server functions)
grant all on public.profiles         to service_role;
grant all on public.user_roles       to service_role;
grant all on public.tutor_threads    to service_role;
grant all on public.tutor_messages   to service_role;
grant all on public.exercises        to service_role;
grant all on public.exercise_attempts to service_role;
grant all on public.classes          to service_role;
grant all on public.class_members    to service_role;
grant all on public.assignments      to service_role;
grant all on public.meetings         to service_role;
grant all on public.progress_events  to service_role;
grant all on public.reports          to service_role;
grant all on public.message_feedback to service_role;

-- Sequences
grant usage, select on all sequences in schema public to authenticated, service_role;

-- ═══════════════════════════════════════════════════════════════════════════
-- Enable RLS on every table
-- ═══════════════════════════════════════════════════════════════════════════

alter table public.profiles          enable row level security;
alter table public.user_roles        enable row level security;
alter table public.tutor_threads     enable row level security;
alter table public.tutor_messages    enable row level security;
alter table public.exercises         enable row level security;
alter table public.exercise_attempts enable row level security;
alter table public.classes           enable row level security;
alter table public.class_members     enable row level security;
alter table public.assignments       enable row level security;
alter table public.meetings          enable row level security;
alter table public.progress_events   enable row level security;
alter table public.reports           enable row level security;
alter table public.message_feedback  enable row level security;

-- ═══════════════════════════════════════════════════════════════════════════
-- profiles
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Users can read their own profile"
  on public.profiles for select
  using (id = auth.uid());

create policy "Admins can read all profiles"
  on public.profiles for select
  using (public.has_role(auth.uid(), 'admin'));

create policy "Teachers can read student profiles in their classes"
  on public.profiles for select
  using (
    public.has_role(auth.uid(), 'teacher')
    and id in (
      select cm.student_id from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where c.teacher_id = auth.uid()
    )
  );

create policy "Users can update their own profile"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "Admins can update any profile"
  on public.profiles for update
  using (public.has_role(auth.uid(), 'admin'));

-- ═══════════════════════════════════════════════════════════════════════════
-- user_roles
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Users can read their own roles"
  on public.user_roles for select
  using (user_id = auth.uid());

create policy "Admins can read all roles"
  on public.user_roles for select
  using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can insert roles"
  on public.user_roles for insert
  with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins can delete roles"
  on public.user_roles for delete
  using (public.has_role(auth.uid(), 'admin'));

-- Allow self-assignment of student role during signup (via trigger/service_role)
-- The trigger runs as security definer, so it bypasses RLS.

-- ═══════════════════════════════════════════════════════════════════════════
-- tutor_threads
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Owner can CRUD own threads"
  on public.tutor_threads for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Teachers can read threads of their students"
  on public.tutor_threads for select
  using (
    public.has_role(auth.uid(), 'teacher')
    and user_id in (
      select cm.student_id from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where c.teacher_id = auth.uid()
    )
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- tutor_messages
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Owner can CRUD messages in own threads"
  on public.tutor_messages for all
  using (
    thread_id in (select id from public.tutor_threads where user_id = auth.uid())
  )
  with check (
    thread_id in (select id from public.tutor_threads where user_id = auth.uid())
  );

create policy "Teachers can read messages of their students"
  on public.tutor_messages for select
  using (
    public.has_role(auth.uid(), 'teacher')
    and thread_id in (
      select t.id from public.tutor_threads t
      join public.class_members cm on cm.student_id = t.user_id
      join public.classes c on c.id = cm.class_id
      where c.teacher_id = auth.uid()
    )
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- exercises
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Owner can CRUD own exercises"
  on public.exercises for all
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

create policy "Teachers can read exercises of their students"
  on public.exercises for select
  using (
    public.has_role(auth.uid(), 'teacher')
    and author_id in (
      select cm.student_id from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where c.teacher_id = auth.uid()
    )
  );

create policy "Teachers can update exercises of their students"
  on public.exercises for update
  using (
    public.has_role(auth.uid(), 'teacher')
    and author_id in (
      select cm.student_id from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where c.teacher_id = auth.uid()
    )
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- exercise_attempts
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Students can insert their own attempts"
  on public.exercise_attempts for insert
  with check (student_id = auth.uid());

create policy "Students can read their own attempts"
  on public.exercise_attempts for select
  using (student_id = auth.uid());

create policy "Teachers can read attempts in their classes"
  on public.exercise_attempts for select
  using (
    public.has_role(auth.uid(), 'teacher')
    and student_id in (
      select cm.student_id from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where c.teacher_id = auth.uid()
    )
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- classes
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Teacher can CRUD own classes"
  on public.classes for all
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid());

create policy "Students can read classes they belong to"
  on public.classes for select
  using (
    id in (select class_id from public.class_members where student_id = auth.uid())
  );

create policy "Admins can read all classes"
  on public.classes for select
  using (public.has_role(auth.uid(), 'admin'));

-- ═══════════════════════════════════════════════════════════════════════════
-- class_members
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Teacher can manage members of own classes"
  on public.class_members for all
  using (
    class_id in (select id from public.classes where teacher_id = auth.uid())
  )
  with check (
    class_id in (select id from public.classes where teacher_id = auth.uid())
  );

create policy "Students can read their own memberships"
  on public.class_members for select
  using (student_id = auth.uid());

-- ═══════════════════════════════════════════════════════════════════════════
-- assignments
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Teachers can CRUD assignments in their classes"
  on public.assignments for all
  using (
    class_id in (select id from public.classes where teacher_id = auth.uid())
  )
  with check (
    class_id in (select id from public.classes where teacher_id = auth.uid())
  );

create policy "Students can read published assignments in their classes"
  on public.assignments for select
  using (
    published = true
    and class_id in (select class_id from public.class_members where student_id = auth.uid())
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- meetings
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Teachers can CRUD their own meetings"
  on public.meetings for all
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid());

create policy "Students can read meetings in their classes"
  on public.meetings for select
  using (
    class_id in (select class_id from public.class_members where student_id = auth.uid())
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- progress_events
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Users can insert their own events"
  on public.progress_events for insert
  with check (user_id = auth.uid());

create policy "Users can read their own events"
  on public.progress_events for select
  using (user_id = auth.uid());

create policy "Teachers can read events of their students"
  on public.progress_events for select
  using (
    public.has_role(auth.uid(), 'teacher')
    and user_id in (
      select cm.student_id from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where c.teacher_id = auth.uid()
    )
  );

create policy "Admins can read all events"
  on public.progress_events for select
  using (public.has_role(auth.uid(), 'admin'));

-- ═══════════════════════════════════════════════════════════════════════════
-- reports
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Users can create reports"
  on public.reports for insert
  with check (from_user = auth.uid());

create policy "Admins can read all reports"
  on public.reports for select
  using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can update reports (mark read)"
  on public.reports for update
  using (public.has_role(auth.uid(), 'admin'));

-- ═══════════════════════════════════════════════════════════════════════════
-- message_feedback
-- ═══════════════════════════════════════════════════════════════════════════

create policy "Users can insert/update their own feedback"
  on public.message_feedback for insert
  with check (user_id = auth.uid());

create policy "Users can update their own feedback"
  on public.message_feedback for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Users can read their own feedback"
  on public.message_feedback for select
  using (user_id = auth.uid());

create policy "Admins can read all feedback"
  on public.message_feedback for select
  using (public.has_role(auth.uid(), 'admin'));


-- 003_indexes.sql
-- Performance indexes for frequently queried columns

-- Tutor threads by owner
create index idx_tutor_threads_user_id on public.tutor_threads (user_id);
create index idx_tutor_threads_updated on public.tutor_threads (user_id, updated_at desc);

-- Messages by thread
create index idx_tutor_messages_thread_id on public.tutor_messages (thread_id, created_at);

-- Exercises by author
create index idx_exercises_author_id on public.exercises (author_id);
create index idx_exercises_thread_id on public.exercises (thread_id);

-- Exercise attempts by student
create index idx_exercise_attempts_student on public.exercise_attempts (student_id, created_at desc);
create index idx_exercise_attempts_exercise on public.exercise_attempts (exercise_id);

-- Class members for membership lookups
create index idx_class_members_student on public.class_members (student_id);

-- Progress events for analytics queries
create index idx_progress_events_user on public.progress_events (user_id, created_at desc);
create index idx_progress_events_kind on public.progress_events (user_id, kind, created_at desc);

-- Assignments by class
create index idx_assignments_class on public.assignments (class_id);

-- Meetings by class/teacher
create index idx_meetings_class on public.meetings (class_id);
create index idx_meetings_teacher on public.meetings (teacher_id, starts_at);

-- Reports for admin inbox
create index idx_reports_created on public.reports (created_at desc);

-- Feedback by message
create index idx_feedback_message on public.message_feedback (message_id);


-- 004_storage.sql
-- Storage bucket for tutor attachments

-- Create bucket if it doesn't exist
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'attachments', 
  'attachments', 
  true, -- Needs to be public so the AI gateway can read the URLs directly
  10485760, -- 10MB
  '{image/png,image/jpeg,image/webp,application/pdf,text/plain}'
)
on conflict (id) do update set 
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types,
  public = excluded.public;

-- Set up RLS policies on storage.objects

-- Allow users to upload their own attachments
create policy "Users can upload attachments"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'attachments' and
  (auth.uid())::text = (owner)::text
);

-- Allow users to read their own attachments
create policy "Users can read their own attachments"
on storage.objects for select
to authenticated
using (
  bucket_id = 'attachments' and
  (auth.uid())::text = (owner)::text
);

-- Allow users to delete their own attachments
create policy "Users can delete their own attachments"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'attachments' and
  (auth.uid())::text = (owner)::text
);
