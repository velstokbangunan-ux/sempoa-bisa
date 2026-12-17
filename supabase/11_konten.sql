-- Konten situs publik: kegiatan dan galeri. Membutuhkan 10_admin.sql (fungsi is_staff). Aman dijalankan berulang.
create table if not exists activities (
  id bigint generated always as identity primary key,
  title text not null, description text not null default '', activity_date date,
  photo_url text, photo_path text,
  created_by uuid default auth.uid() references profiles, created_at timestamptz not null default now());
create table if not exists gallery (
  id bigint generated always as identity primary key,
  caption text, photo_url text not null, photo_path text not null,
  created_by uuid default auth.uid() references profiles, created_at timestamptz not null default now());

alter table activities enable row level security;
alter table gallery enable row level security;
do $$ declare t text; begin
  foreach t in array array['activities', 'gallery'] loop
    execute format('drop policy if exists public_read on %I', t);
    execute format('create policy public_read on %I for select to anon, authenticated using (true)', t);
    execute format('drop policy if exists staff_write on %I', t);
    execute format('create policy staff_write on %I for all to authenticated using (public.is_staff()) with check (public.is_staff())', t);
  end loop;
end $$;

-- penyimpanan foto situs: bucket publik (dibaca siapa saja), ditulis hanya Owner dan Admin
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site', 'site', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
drop policy if exists site_select on storage.objects;
drop policy if exists site_insert on storage.objects;
drop policy if exists site_update on storage.objects;
drop policy if exists site_delete on storage.objects;
create policy site_select on storage.objects for select to authenticated using (bucket_id = 'site' and public.is_staff());
create policy site_insert on storage.objects for insert to authenticated with check (bucket_id = 'site' and public.is_staff());
create policy site_update on storage.objects for update to authenticated using (bucket_id = 'site' and public.is_staff()) with check (bucket_id = 'site' and public.is_staff());
create policy site_delete on storage.objects for delete to authenticated using (bucket_id = 'site' and public.is_staff());
