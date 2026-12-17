alter table invoices add column reminded_by uuid references profiles;
create function jkt_today() returns date language sql stable as $$ select (now() at time zone 'Asia/Jakarta')::date $$;

-- internal: dipanggil Owner (lewat pembungkus) atau pg_cron
create function issue_month(p_month date) returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into invoices (student_id, period, amount, due_date, note)
  select s.id, p_month, (select monthly_fee from settings), p_month + 19, 'Tagihan bulanan'
  from students s where s.status = 'Aktif' and s.group_id is not null
  on conflict (student_id, period) do nothing;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function issue_month(date) from public, anon, authenticated;

create function issue_invoices_now() returns int language plpgsql security definer set search_path = public as $$
begin
  if my_role() is distinct from 'owner' then raise exception 'Hanya Owner'; end if;
  return issue_month(date_trunc('month', jkt_today())::date);
end $$;
revoke execute on function issue_invoices_now() from public, anon;

-- siswa baru ditempatkan ke kelompok di tengah bulan: tagihan proporsional
create function bill_on_placement() returns trigger language plpgsql security definer set search_path = public as $$
declare tot int; rem int; fee int; amt int; d0 date := jkt_today(); m date := date_trunc('month', jkt_today())::date;
begin
  if new.group_id is null or old.group_id is not null or new.status <> 'Aktif' then return new; end if;
  select count(*), count(*) filter (where d::date >= d0) into tot, rem
  from generate_series(m, (m + interval '1 month - 1 day')::date, interval '1 day') d
  where exists (select 1 from groups g, jsonb_array_elements(g.schedule) x where g.id = new.group_id
    and x->>'hari' = (array['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'])[extract(dow from d::date)::int + 1]);
  if rem = 0 then return new; end if;
  select monthly_fee into fee from settings;
  amt := case when rem = tot then fee else round(fee::numeric * rem / tot / 1000)::int * 1000 end;
  insert into invoices (student_id, period, amount, due_date, note)
  values (new.id, m, amt, greatest(d0 + 7, m + 19),
    case when rem = tot then 'Tagihan bulanan' else format('Proporsional %s dari %s pertemuan', rem, tot) end)
  on conflict (student_id, period) do nothing;
  return new;
end $$;
create trigger t_bill after update of group_id on students for each row execute function bill_on_placement();

create function pay_invoice(p_id bigint, p_method text) returns void language plpgsql security definer set search_path = public as $$
begin
  if my_role() is null then raise exception 'Tidak berwenang'; end if;
  update invoices i set paid_at = jkt_today(), method = p_method, paid_by = auth.uid()
  where i.id = p_id and i.paid_at is null
    and (my_role() = 'owner' or exists (select 1 from students s where s.id = i.student_id and s.coach_id = auth.uid()));
  if not found then raise exception 'Tagihan tidak ditemukan atau sudah lunas'; end if;
end $$;

create function log_reminder(p_id bigint) returns void language plpgsql security definer set search_path = public as $$
begin
  update invoices i set reminded_at = now(), reminded_by = auth.uid()
  where i.id = p_id and my_role() is not null
    and (my_role() = 'owner' or exists (select 1 from students s where s.id = i.student_id and s.coach_id = auth.uid()));
end $$;

-- Penerbitan otomatis tanggal 1 (07:00 WIB). Aktifkan dulu: Database > Extensions > pg_cron, lalu jalankan:
-- select cron.schedule('terbit-tagihan', '0 0 1 * *', $$ select issue_month(date_trunc('month', now() at time zone 'Asia/Jakarta')::date) $$);
