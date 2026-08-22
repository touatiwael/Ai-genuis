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
