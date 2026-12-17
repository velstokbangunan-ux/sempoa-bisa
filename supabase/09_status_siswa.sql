-- Coach dan Owner dapat menonaktifkan / mengaktifkan siswa lewat fungsi ini.
-- Coach tetap tidak bisa mengubah tanggal lahir atau level secara langsung.
create or replace function guard_student() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if my_role() = 'coach' then
    if tg_op = 'INSERT' then
      new.status := case when new.birth_date > current_date - interval '3 years' then 'Menunggu persetujuan' else 'Aktif' end;
      new.group_id := null;
    elsif coalesce(current_setting('app.exam_pass', true), '') <> '1' then
      if (new.birth_date, new.level) is distinct from (old.birth_date, old.level) then
        raise exception 'Tanggal lahir dan level hanya dapat diubah Owner';
      end if;
      if new.status is distinct from old.status and coalesce(current_setting('app.status_ok', true), '') <> '1' then
        raise exception 'Gunakan klik status untuk mengubah status siswa';
      end if;
    end if;
  end if;
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    new.group_id := null; new.exam_ready := false;
  end if;
  return new;
end $$;

create or replace function set_student_status(p_student bigint, p_status text) returns void language plpgsql security definer set search_path = public as $$
declare s students;
begin
  if my_role() is null then raise exception 'Tidak berwenang'; end if;
  select * into s from students where id = p_student for update;
  if not found or (my_role() = 'coach' and s.coach_id <> auth.uid()) then raise exception 'Siswa tidak ditemukan'; end if;
  if not ((s.status = 'Aktif' and p_status in ('Cuti', 'Berhenti'))
       or (s.status = 'Cuti' and p_status in ('Aktif', 'Berhenti'))
       or (s.status = 'Berhenti' and p_status = 'Aktif')) then
    raise exception 'Status % tidak bisa diubah menjadi %', s.status, p_status;
  end if;
  perform set_config('app.status_ok', '1', true);
  update students set status = p_status where id = p_student;
end $$;
revoke execute on function set_student_status(bigint, text) from public, anon;
grant execute on function set_student_status(bigint, text) to authenticated;
