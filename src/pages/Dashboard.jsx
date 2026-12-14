import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { LevelBadge, Table, Loading, LEVEL } from '../components/ui'
import { rp, bulan, tgl, today } from '../components/Invoices'

const count = (table) => supabase.from(table).select('*', { count: 'exact', head: true })

function CountUp({ value }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(value)
    let raf, t0
    const tick = (t) => {
      t0 ??= t
      const p = Math.min((t - t0) / 600, 1)
      setN(Math.round(value * (1 - (1 - p) ** 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return n
}

export default function Dashboard({ profile }) {
  const owner = profile.role !== 'coach'
  const [d, setD] = useState(null)

  useEffect(() => {
    const groups = count('groups'); if (!owner) groups.eq('coach_id', profile.id)
    Promise.all([
      count('students').eq('status', 'Aktif'),
      count('students').eq('status', 'Aktif').is('group_id', null),
      groups,
      supabase.from('invoices').select('*, students(name)').is('paid_at', null).lt('due_date', today()).order('due_date'),
      owner ? supabase.from('notifications').select('*, students(name)').eq('status', 'Baru')
            : supabase.from('students').select('id, name, level').eq('status', 'Aktif').is('group_id', null).order('name'),
    ]).then(([s, w, g, late, list]) => setD({ s: s.count, w: w.count, g: g.count, late: late.data ?? [], list: list.data ?? [] }))
  }, [profile.id])

  if (!d) return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="animate-pulse bg-white p-5"><div className="h-3 w-24 rounded bg-slate-100" /><div className="mt-3 h-8 w-12 rounded bg-slate-100" /></div>)}
      </div>
      <Table head={['Siswa', 'Bulan', 'Nominal', 'Jatuh Tempo']} rows={[]} loading />
    </div>
  )
  const lateTotal = d.late.reduce((a, i) => a + i.amount, 0)
  const stats = [['Siswa Aktif', d.s], ['Menunggu Kelompok', d.w], ['Kelompok', d.g], ['Tagihan Terlambat', d.late.length, d.late.length ? rp(lateTotal) : null]]

  return (
    <div className="space-y-10">
      <dl className="grid grid-cols-2 divide-x divide-y divide-line overflow-hidden rounded-xl border border-line bg-white lg:grid-cols-4 lg:divide-y-0">
        {stats.map(([label, value, hint]) => (
          <div key={label} className="p-5">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className={`mt-1 font-heading text-3xl font-bold ${label === 'Tagihan Terlambat' && value ? 'text-danger' : ''}`}><CountUp value={value} /></dd>
            {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
          </div>
        ))}
      </dl>
      <section>
        <h2 className="mb-3 text-base font-semibold">Tagihan Terlambat</h2>
        <Table head={['Siswa', 'Bulan', 'Nominal', 'Jatuh Tempo']} empty="Tidak ada tagihan terlambat."
          rows={d.late.map((i) => [i.id, [i.students.name, bulan(i.period), rp(i.amount), tgl(i.due_date)]])} />
      </section>
      <section>
        <h2 className="mb-3 text-base font-semibold">{owner ? 'Notifikasi Baru' : 'Siswa Menunggu Kelompok'}</h2>
        {owner
          ? <Table head={['Siswa', 'Keterangan', 'Tanggal']} empty="Tidak ada notifikasi baru."
              rows={d.list.map((n) => [n.id, [n.students.name, n.type === 'usia' ? 'Persetujuan usia' : n.graduated ? 'Tamat program' : <>Lulus <LevelBadge level={n.level} /></>, tgl(n.created_at)]])} />
          : <Table head={['Siswa', 'Level']} empty="Seluruh siswa aktif telah memiliki kelompok."
              rows={d.list.map((s) => [s.id, [s.name, <LevelBadge level={s.level} />]])} />}
      </section>
    </div>
  )
}
