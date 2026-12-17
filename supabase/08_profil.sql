-- Aman dijalankan berulang kali.
alter table profiles add column if not exists avatar_url text;

-- hanya nama dan foto milik sendiri yang bisa diubah; peran, username, status tetap aman
create or replace function update_my_profile(p_name text, p_avatar text) returns profiles language plpgsql security definer set search_path = public as $$
declare r profiles;
begin
  if my_role() is null then raise exception 'Tidak berwenang'; end if;
  if length(trim(coalesce(p_name, ''))) < 2 then raise exception 'Nama minimal 2 karakter'; end if;
  if p_avatar is not null and position('/storage/v1/object/public/avatars/' || auth.uid()::text || '/' in p_avatar) = 0 then
    raise exception 'Alamat foto tidak valid';
  end if;
  update profiles set name = trim(p_name), avatar_url = p_avatar where id = auth.uid() returning * into r;
  return r;
end $$;
revoke execute on function update_my_profile(text, text) from public, anon;
grant execute on function update_my_profile(text, text) to authenticated;

-- penyimpanan foto: bucket publik (foto dapat dibuka lewat URL), tulis hanya ke folder sendiri
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists avatars_select on storage.objects;
drop policy if exists avatars_insert on storage.objects;
drop policy if exists avatars_update on storage.objects;
drop policy if exists avatars_delete on storage.objects;
-- unggah dengan "upsert" membutuhkan izin select, insert, dan update
create policy avatars_select on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_update on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_delete on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
