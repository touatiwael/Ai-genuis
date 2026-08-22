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
