-- guard siswa: level/status hanya berubah lewat record_exam (flag transaksi) atau Owner
create or replace function guard_student() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if my_role() = 'coach' then
    if tg_op = 'INSERT' then
      new.status := case when new.birth_date > current_date - interval '3 years' then 'Menunggu persetujuan' else 'Aktif' end;
      new.group_id := null;
    elsif (new.status, new.birth_date, new.level) is distinct from (old.status, old.birth_date, old.level)
          and coalesce(current_setting('app.exam_pass', true), '') <> '1' then
      raise exception 'Status, tanggal lahir, dan level hanya dapat diubah Owner';
    end if;
  end if;
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    new.group_id := null; new.exam_ready := false;
  end if;
  return new;
end $$;

-- coach tidak boleh menghapus siswa
drop policy coach_students on students;
create policy coach_students_r on students for select to authenticated using (my_role() = 'coach' and coach_id = auth.uid());
create policy coach_students_i on students for insert to authenticated with check (my_role() = 'coach' and coach_id = auth.uid());
create policy coach_students_u on students for update to authenticated using (my_role() = 'coach' and coach_id = auth.uid()) with check (my_role() = 'coach' and coach_id = auth.uid());

create function record_exam(p_student bigint, p_score numeric) returns text language plpgsql security definer set search_path = public as $$
declare s students; nxt text; ord text[] := array['J1','J2','FD','IM','AD'];
begin
  if my_role() is null then raise exception 'Tidak berwenang'; end if;
  if p_score is null or p_score < 0 or p_score > 10 then raise exception 'Nilai harus 0 sampai 10'; end if;
  select * into s from students where id = p_student for update;
  if not found or (my_role() = 'coach' and s.coach_id <> auth.uid()) then raise exception 'Siswa tidak ditemukan'; end if;
  if s.status <> 'Aktif' or not s.exam_ready then raise exception 'Siswa belum ditandai siap ujian'; end if;
  insert into exams (student_id, level, score) values (s.id, s.level, p_score);
  if p_score < 7 then return 'ulang'; end if;
  perform set_config('app.exam_pass', '1', true);
  insert into notifications (type, student_id, level, graduated) values ('sert', s.id, s.level, s.level = 'AD');
  if s.level = 'AD' then
    update students set status = 'Tamat', group_id = null, exam_ready = false where id = s.id;
    return 'tamat';
  end if;
  nxt := ord[array_position(ord, s.level) + 1];
  update students set level = nxt, group_id = null, exam_ready = false where id = s.id;
  return 'naik:' || nxt;
end $$;

create function decide_age(p_notif bigint, p_ok boolean) returns void language plpgsql security definer set search_path = public as $$
declare sid bigint;
begin
  if my_role() is distinct from 'owner' then raise exception 'Hanya Owner'; end if;
  update notifications set status = case when p_ok then 'Disetujui' else 'Ditolak' end
    where id = p_notif and type = 'usia' and status = 'Baru' returning student_id into sid;
  if sid is null then raise exception 'Notifikasi tidak ditemukan atau sudah diproses'; end if;
  update students set status = case when p_ok then 'Aktif' else 'Ditolak' end where id = sid and status = 'Menunggu persetujuan';
end $$;
