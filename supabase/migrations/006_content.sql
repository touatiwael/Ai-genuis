-- Migration: 006_content
-- RLS deny-by-default; access via server fns.

-- 1. `content` storage bucket for PDFs/images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('content','content', true, 52428800,
  '{application/pdf,image/png,image/jpeg,image/webp,image/gif}')
on conflict (id) do update set file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types, public = excluded.public;

-- 2. Tables
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  topic text,                       -- Algebra|Geometry|Calculus|Probability|...
  level text,                       -- Beginner|Intermediate|Advanced
  description text,
  published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lesson_materials (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  kind text not null check (kind in ('video','pdf','image')),
  title text,
  url text not null,
  storage_path text,                -- set for uploaded pdf/image, null for video
  mime_type text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Enable RLS (deny by default, queries will use service_role)
alter table public.lessons enable row level security;
alter table public.lesson_materials enable row level security;

-- 4. Indexes
create index idx_lessons_teacher_published_sort on public.lessons(teacher_id, published, sort_order);
create index idx_lesson_materials_lesson_sort on public.lesson_materials(lesson_id, sort_order);
