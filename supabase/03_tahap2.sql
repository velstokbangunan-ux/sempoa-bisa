create function guard_student() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if my_role() = 'coach' then
    if tg_op = 'INSERT' then
      new.status := case when new.birth_date > current_date - interval '3 years' then 'Menunggu persetujuan' else 'Aktif' end;
      new.group_id := null;
    elsif (new.status, new.birth_date, new.level) is distinct from (old.status, old.birth_date, old.level) then
      raise exception 'Status, tanggal lahir, dan level hanya dapat diubah Owner';
    end if;
  end if;
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    new.group_id := null; new.exam_ready := false;
  end if;
  return new;
end $$;
create trigger t_student_guard before insert or update on students for each row execute function guard_student();

create function notify_young() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'Menunggu persetujuan' then
    insert into notifications (type, student_id, level) values ('usia', new.id, new.level);
  end if;
  return new;
end $$;
create trigger t_student_notify after insert on students for each row execute function notify_young();

-- serah-terima + nonaktif dalam satu transaksi
create function deactivate_coach(target uuid, receiver uuid) returns void language plpgsql set search_path = public as $$
begin
  if my_role() is distinct from 'owner' then raise exception 'Hanya Owner'; end if;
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
