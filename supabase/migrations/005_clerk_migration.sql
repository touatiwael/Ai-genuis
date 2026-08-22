-- 005_clerk_migration.sql

-- 1. Add clerk_user_id to profiles
alter table public.profiles add column clerk_user_id text unique;

-- 2. Drop the existing foreign keys pointing to auth.users
alter table public.profiles drop constraint profiles_id_fkey;
alter table public.user_roles drop constraint user_roles_user_id_fkey;
alter table public.tutor_threads drop constraint tutor_threads_user_id_fkey;
alter table public.exercises drop constraint exercises_author_id_fkey;
alter table public.exercise_attempts drop constraint exercise_attempts_student_id_fkey;
alter table public.classes drop constraint classes_teacher_id_fkey;
alter table public.class_members drop constraint class_members_student_id_fkey;
alter table public.meetings drop constraint meetings_teacher_id_fkey;
alter table public.progress_events drop constraint progress_events_user_id_fkey;
alter table public.reports drop constraint reports_from_user_fkey;
alter table public.message_feedback drop constraint message_feedback_user_id_fkey;

-- 3. Repoint to public.profiles(id)
alter table public.user_roles add constraint user_roles_user_id_fkey foreign key (user_id) references public.profiles(id) on delete cascade;
alter table public.tutor_threads add constraint tutor_threads_user_id_fkey foreign key (user_id) references public.profiles(id) on delete cascade;
alter table public.exercises add constraint exercises_author_id_fkey foreign key (author_id) references public.profiles(id);
alter table public.exercise_attempts add constraint exercise_attempts_student_id_fkey foreign key (student_id) references public.profiles(id) on delete cascade;
alter table public.classes add constraint classes_teacher_id_fkey foreign key (teacher_id) references public.profiles(id) on delete cascade;
alter table public.class_members add constraint class_members_student_id_fkey foreign key (student_id) references public.profiles(id) on delete cascade;
alter table public.meetings add constraint meetings_teacher_id_fkey foreign key (teacher_id) references public.profiles(id);
alter table public.progress_events add constraint progress_events_user_id_fkey foreign key (user_id) references public.profiles(id) on delete cascade;
alter table public.reports add constraint reports_from_user_fkey foreign key (from_user) references public.profiles(id) on delete set null;
alter table public.message_feedback add constraint message_feedback_user_id_fkey foreign key (user_id) references public.profiles(id) on delete cascade;

-- 4. Drop trigger and function for auth.users
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

-- 5. Storage policies
-- We are replacing auth.uid() dependencies. The bucket policies for browser upload are removed
-- since uploads will go through server functions using service_role (which bypasses RLS).
drop policy if exists "Authenticated users can upload attachments" on storage.objects;
drop policy if exists "Users can update their own attachments" on storage.objects;
drop policy if exists "Users can delete their own attachments" on storage.objects;

-- Comment on enforcement
comment on table public.profiles is 'Users are now managed by Clerk. RLS is deny-by-default; access is via server functions.';
