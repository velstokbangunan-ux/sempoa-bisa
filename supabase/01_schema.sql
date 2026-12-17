create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null, name text not null,
  role text not null check (role in ('owner','coach')),
  active boolean not null default true);
create table settings (id int primary key default 1 check (id = 1), monthly_fee int not null default 250000, effective_from date not null default current_date);
insert into settings default values;
create table groups (
  id bigint generated always as identity primary key, name text not null,
  level text not null check (level in ('J1','J2','FD','IM','AD')),
  coach_id uuid not null references profiles, schedule jsonb not null);
create table students (
  id bigint generated always as identity primary key, name text not null, birth_date date not null, gender text,
  address text, guardian text not null, whatsapp text not null,
  level text not null check (level in ('J1','J2','FD','IM','AD')),
  group_id bigint references groups, coach_id uuid not null references profiles,
  status text not null default 'Aktif' check (status in ('Aktif','Cuti','Berhenti','Tamat','Menunggu persetujuan','Ditolak')),
  exam_ready boolean not null default false, registered_at date not null default current_date);
create table invoices (
  id bigint generated always as identity primary key, student_id bigint not null references students,
  period date not null, amount int not null, due_date date not null, note text,
  paid_at date, method text check (method in ('Tunai','Transfer')), paid_by uuid references profiles,
  reminded_at timestamptz, unique (student_id, period));
create table attendance (
  group_id bigint references groups, date date, student_id bigint references students,
  status text not null check (status in ('H','I','S','A')), primary key (group_id, date, student_id));
create table exams (
  id bigint generated always as identity primary key, student_id bigint not null references students,
  level text not null, score numeric(3,1) not null check (score between 0 and 10), taken_at date not null default current_date);
create table notifications (
  id bigint generated always as identity primary key, type text not null check (type in ('sert','usia')),
  student_id bigint not null references students, level text, graduated boolean not null default false,
  status text not null default 'Baru', created_at date not null default current_date, given_at date);

-- coach siswa selalu mengikuti coach kelompoknya
create function sync_student_coach() returns trigger language plpgsql set search_path = public as $$
begin
  if new.group_id is not null then select coach_id into new.coach_id from groups where id = new.group_id; end if;
  return new;
end $$;
create trigger t_student_coach before insert or update on students for each row execute function sync_student_coach();
create function sync_group_coach() returns trigger language plpgsql set search_path = public as $$
begin update students set coach_id = new.coach_id where group_id = new.id; return new; end $$;
create trigger t_group_coach after update of coach_id on groups for each row execute function sync_group_coach();

create function my_role() returns text language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() and active $$;

do $$ declare t text; begin
  foreach t in array array['profiles','settings','groups','students','invoices','attendance','exams','notifications'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy owner_all on %I for all to authenticated using (my_role() = ''owner'') with check (my_role() = ''owner'')', t);
  end loop;
end $$;
create policy read_self on profiles for select to authenticated using (id = auth.uid() or my_role() is not null);
create policy read_fee on settings for select to authenticated using (my_role() is not null);
create policy read_groups on groups for select to authenticated using (my_role() is not null);
create policy coach_groups on groups for all to authenticated
  using (my_role() = 'coach' and coach_id = auth.uid()) with check (my_role() = 'coach' and coach_id = auth.uid());
create policy coach_students on students for all to authenticated
  using (my_role() = 'coach' and coach_id = auth.uid()) with check (my_role() = 'coach' and coach_id = auth.uid());
-- subquery ke students ikut tersaring RLS
create policy coach_invoices on invoices for select to authenticated using (my_role() = 'coach' and exists (select 1 from students s where s.id = student_id));
create policy coach_attendance on attendance for all to authenticated
  using (my_role() = 'coach' and exists (select 1 from groups g where g.id = group_id and g.coach_id = auth.uid()))
  with check (my_role() = 'coach' and exists (select 1 from groups g where g.id = group_id and g.coach_id = auth.uid()));
create policy coach_exams on exams for select to authenticated using (my_role() = 'coach' and exists (select 1 from students s where s.id = student_id));
