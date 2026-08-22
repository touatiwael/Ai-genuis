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
