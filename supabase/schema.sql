-- BCA TRASH: run this entire file in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position integer not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  category text not null check (category in ('notes','question_papers','assignments','other_materials')),
  title text not null,
  description text,
  file_path text not null unique,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  created_at timestamptz not null default now()
);

create index if not exists resources_subject_category_idx on public.resources(subject_id, category);
create index if not exists resources_created_at_idx on public.resources(created_at desc);
create index if not exists resources_title_search_idx on public.resources using gin (to_tsvector('english', title || ' ' || coalesce(description,'')));

alter table public.subjects enable row level security;
alter table public.resources enable row level security;

-- Visitors can read metadata. Only the exact admin email can mutate.
create policy "Public can read subjects" on public.subjects for select using (true);
create policy "Admin can update subjects" on public.subjects for update
  using ((auth.jwt()->>'email') = 'paulpristo2@gmail.com')
  with check ((auth.jwt()->>'email') = 'paulpristo2@gmail.com');

create policy "Public can read resources" on public.resources for select using (true);
create policy "Admin can insert resources" on public.resources for insert
  with check ((auth.jwt()->>'email') = 'paulpristo2@gmail.com');
create policy "Admin can update resources" on public.resources for update
  using ((auth.jwt()->>'email') = 'paulpristo2@gmail.com')
  with check ((auth.jwt()->>'email') = 'paulpristo2@gmail.com');
create policy "Admin can delete resources" on public.resources for delete
  using ((auth.jwt()->>'email') = 'paulpristo2@gmail.com');

-- Exactly 20 editable subject rows.
insert into public.subjects(name,position)
select 'Subject ' || lpad(n::text,2,'0'), n
from generate_series(1,20) as n
on conflict (position) do nothing;

-- Private bucket. Visitors can only preview through short-lived signed URLs generated
-- for known resources by the client; do not enable public bucket access.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values (
  'bca-resources','bca-resources',false,52428800,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain','image/jpeg','image/png','application/zip','application/x-zip-compressed'
  ]
)
on conflict (id) do update set public=false;

create policy "Admin can upload objects" on storage.objects for insert to authenticated
  with check (bucket_id='bca-resources' and (auth.jwt()->>'email')='paulpristo2@gmail.com');
create policy "Admin can update objects" on storage.objects for update to authenticated
  using (bucket_id='bca-resources' and (auth.jwt()->>'email')='paulpristo2@gmail.com')
  with check (bucket_id='bca-resources' and (auth.jwt()->>'email')='paulpristo2@gmail.com');
create policy "Admin can delete objects" on storage.objects for delete to authenticated
  using (bucket_id='bca-resources' and (auth.jwt()->>'email')='paulpristo2@gmail.com');

-- Visitors need read access to files for in-browser preview. This permits reading
-- objects in the private bucket; signed URLs are short-lived. Note that previewing
-- cannot technically prevent a visitor from saving/capturing content they can view.
create policy "Visitors can read library objects" on storage.objects for select
  using (bucket_id='bca-resources');
