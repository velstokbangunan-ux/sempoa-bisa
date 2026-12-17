create function check_group_clash() returns trigger language plpgsql set search_path = public as $$
begin
  if exists (
    select 1 from groups g, jsonb_array_elements(g.schedule) x, jsonb_array_elements(new.schedule) y
    where g.coach_id = new.coach_id and g.id is distinct from new.id and x->>'hari' = y->>'hari'
      and abs(extract(epoch from (x->>'jam')::time - (y->>'jam')::time)) < 5400
  ) then raise exception 'Jadwal bentrok dengan kelompok lain milik coach ini'; end if;
  return new;
end $$;
create trigger t_group_clash before insert or update of schedule, coach_id on groups for each row execute function check_group_clash();

create function check_student_level() returns trigger language plpgsql set search_path = public as $$
begin
  if new.group_id is not null and new.level is distinct from (select level from groups where id = new.group_id) then
    raise exception 'Level siswa harus sama dengan level kelompok';
  end if;
  return new;
end $$;
create trigger t_student_level before insert or update of group_id on students for each row execute function check_student_level();

-- absensi: coach hanya boleh mengisi sekali (terkunci), koreksi oleh Owner
drop policy coach_attendance on attendance;
create policy coach_att_read on attendance for select to authenticated
  using (my_role() = 'coach' and exists (select 1 from groups g where g.id = group_id and g.coach_id = auth.uid()));
create policy coach_att_insert on attendance for insert to authenticated
  with check (my_role() = 'coach' and exists (select 1 from groups g where g.id = group_id and g.coach_id = auth.uid()));
alter table attendance add constraint att_not_future check (date <= current_date) not valid;
