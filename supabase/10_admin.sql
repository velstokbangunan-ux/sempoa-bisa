-- Peran baru: admin (semua fitur Owner dan Coach, plus Data User). Aman dijalankan berulang.
alter table profiles drop constraint if exists profiles_role_check;
alter table profiles add constraint profiles_role_check check (role in ('admin', 'owner', 'coach'));

create or replace function is_staff() returns boolean language sql stable as $$ select coalesce(my_role() in ('owner', 'admin'), false) $$;

-- semua hak Owner juga berlaku untuk admin
do $$ declare t text; begin
  foreach t in array array['profiles','settings','groups','students','invoices','attendance','exams','notifications'] loop
    execute format('drop policy if exists owner_all on %I', t);
    execute format('create policy owner_all on %I for all to authenticated using (is_staff()) with check (is_staff())', t);
  end loop;
end $$;

create or replace function issue_invoices_now() returns int language plpgsql security definer set search_path = public as $$
begin
  if not is_staff() then raise exception 'Hanya Owner atau Admin'; end if;
  return issue_month(date_trunc('month', jkt_today())::date);
end $$;

create or replace function decide_age(p_notif bigint, p_ok boolean) returns void language plpgsql security definer set search_path = public as $$
declare sid bigint;
begin
  if not is_staff() then raise exception 'Hanya Owner atau Admin'; end if;
  update notifications set status = case when p_ok then 'Disetujui' else 'Ditolak' end
    where id = p_notif and type = 'usia' and status = 'Baru' returning student_id into sid;
  if sid is null then raise exception 'Notifikasi tidak ditemukan atau sudah diproses'; end if;
  update students set status = case when p_ok then 'Aktif' else 'Ditolak' end where id = sid and status = 'Menunggu persetujuan';
end $$;

create or replace function pay_invoice(p_id bigint, p_method text) returns void language plpgsql security definer set search_path = public as $$
begin
  if my_role() is null then raise exception 'Tidak berwenang'; end if;
  update invoices i set paid_at = jkt_today(), method = p_method, paid_by = auth.uid()
  where i.id = p_id and i.paid_at is null
    and (is_staff() or exists (select 1 from students s where s.id = i.student_id and s.coach_id = auth.uid()));
  if not found then raise exception 'Tagihan tidak ditemukan atau sudah lunas'; end if;
end $$;

create or replace function log_reminder(p_id bigint) returns void language plpgsql security definer set search_path = public as $$
begin
  update invoices i set reminded_at = now(), reminded_by = auth.uid()
  where i.id = p_id and my_role() is not null
    and (is_staff() or exists (select 1 from students s where s.id = i.student_id and s.coach_id = auth.uid()));
end $$;

create or replace function deactivate_coach(target uuid, receiver uuid) returns void language plpgsql set search_path = public as $$
begin
  if not is_staff() then raise exception 'Hanya Owner atau Admin'; end if;
  if exists (select 1 from groups where coach_id = target) or exists (select 1 from students where coach_id = target and status = 'Aktif') then
    if receiver is null or receiver = target or not exists (select 1 from profiles where id = receiver and active and role = 'coach') then
      raise exception 'Pilih coach penerima yang aktif';
    end if;
  end if;
  if receiver is not null then
    if exists (
      select 1 from groups a, groups b, jsonb_array_elements(a.schedule) x, jsonb_array_elements(b.schedule) y
      where a.coach_id = target and b.coach_id = receiver and x->>'hari' = y->>'hari'
        and abs(extract(epoch from (x->>'jam')::time - (y->>'jam')::time)) < 5400
    ) then raise exception 'Jadwal bentrok, pilih coach lain'; end if;
    update groups set coach_id = receiver where coach_id = target;
    update students set coach_id = receiver where coach_id = target;
  end if;
  update profiles set active = false where id = target;
end $$;

-- Membuat akun admin (hanya lewat SQL, tidak bisa dari aplikasi):
-- 1) Authentication > Users > Add user: admin@sempoa.local + password (centang Auto Confirm User)
-- 2) jalankan:
-- insert into profiles (id, username, name, role) select id, 'admin', 'Administrator', 'admin' from auth.users where email = 'admin@sempoa.local'
--   on conflict (id) do update set role = 'admin', active = true;
