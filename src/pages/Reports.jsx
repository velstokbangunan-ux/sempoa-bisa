import { useEffect, useState } from 'react'
import { ClipboardCheck, GraduationCap, Pencil, Save, Undo2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { primary, LevelBadge, Badge, Confirm, Table, input, btn, LEVEL } from '../components/ui'
import { InvoiceTable, rp, bulan, status, today } from '../components/Invoices'

export function PaymentReport({ profile }) {
  const [list, setList] = useState([])
  const [month, setMonth] = useState('all')
  const [st, setSt] = useState('all')
  const [error, setError] = useState('')
  const [ask, setAsk] = useState(null)
  async function load() {
    const { data, error } = await supabase.from('invoices').select('*, students(name)')
    if (error) setError(error.message); else setList(data)
  }
  useEffect(() => { load() }, [])
  async function cancel(i) {
    const { error } = await supabase.from('invoices').update({ paid_at: null, method: null, paid_by: null, correction: `Dibatalkan ${profile.name}, ${today()}` }).eq('id', i.id)
    if (error) setError(error.message); else load()
  }

  const months = [...new Set(list.map((i) => i.period))].sort().reverse()
  const sum = (l) => l.reduce((a, i) => a + i.amount, 0)
  const recap = months.map((m) => {
    const x = list.filter((i) => i.period === m), paid = x.filter((i) => i.paid_at)
    return [m, [bulan(m), x.length, paid.length, x.filter((i) => status(i) === 'Terlambat').length, rp(sum(x)), rp(sum(paid)), Math.round(paid.length / x.length * 100) + '%'], () => setMonth(m)]
  })
  const rows = list.filter((i) => (month === 'all' || i.period === month) && (st === 'all' || status(i) === st))
  const paid = rows.filter((i) => i.paid_at)
  const stats = [['Total Tagihan', rp(sum(rows))], ['Sudah Dibayar', rp(sum(paid))], ['Belum Dibayar', rp(sum(rows) - sum(paid))], ['Tagihan Terlambat', rows.filter((i) => status(i) === 'Terlambat').length]]

  return (
    <div className="space-y-6">
      {error && <p className="font-semibold text-danger">{error}</p>}
      <Table head={['Bulan', 'Tagihan', 'Lunas', 'Terlambat', 'Nominal Tagihan', 'Nominal Dibayar', 'Lunas (%)']} rows={recap} />
      <p className="text-sm text-muted">Pilih bulan untuk menyaring rincian di bawah.</p>
      <div className="grid gap-3 sm:grid-cols-4">
        {stats.map(([l, v]) => <div key={l} className="rounded-xl border border-line bg-white p-4"><p className="text-sm font-semibold text-muted">{l}</p><p className="text-xl font-bold text-ink">{v}</p></div>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <select className={`${input} max-w-xs`} value={month} onChange={(e) => setMonth(e.target.value)}>
          <option value="all">Semua bulan</option>{months.map((m) => <option key={m} value={m}>{bulan(m)}</option>)}
        </select>
        <select className={`${input} max-w-xs`} value={st} onChange={(e) => setSt(e.target.value)}>
          <option value="all">Semua status</option><option>Lunas</option><option>Belum Lunas</option><option>Terlambat</option>
        </select>
      </div>
      <InvoiceTable rows={rows} action={(i) => i.paid_at && <button className={btn} onClick={() => setAsk(i)}><Undo2 size={16} />Batalkan Bayar</button>} />
      {ask && <Confirm danger title="Batalkan pembayaran?" text={`${ask.students.name} (${bulan(ask.period)}). Tagihan akan kembali berstatus belum lunas dan pembayaran dapat dicatat ulang oleh Coach.`} yes="Ya, batalkan" onNo={() => setAsk(null)} onYes={() => { cancel(ask); setAsk(null) }} />}
    </div>
  )
}

const TabIcon = ({ k }) => { const I = { hadir: ClipboardCheck, hasil: GraduationCap, koreksi: Pencil }[k]; return <I size={16} /> }

export function LearningReport() {
  const [tab, setTab] = useState('hadir')
  const [list, setList] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    supabase.from('students').select('id, name, status, level, groups!group_id(name), attendance(status), exams(id, level, score)').order('name')
      .then(({ data, error }) => (error ? setError(error.message) : setList(data)))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {[['hadir', 'Kehadiran'], ['hasil', 'Hasil Belajar'], ['koreksi', 'Koreksi Absensi']].map(([k, l]) => (
          <button key={k} className={tab === k ? primary : btn} onClick={() => setTab(k)}><TabIcon k={k} />{l}</button>
        ))}
      </div>
      {error && <p className="font-semibold text-danger">{error}</p>}
      {tab === 'koreksi' ? <AttendanceFix /> : tab === 'hadir' ? (
        <Table head={['Siswa', 'Kelompok', 'Pertemuan', 'Hadir', 'Izin', 'Sakit', 'Alpa', 'Kehadiran']}
          rows={list.filter((s) => s.status === 'Aktif').map((s) => {
            const n = (k) => s.attendance.filter((a) => a.status === k).length
            return [s.id, [s.name, s.groups?.name ?? '-', s.attendance.length, n('H'), n('I'), n('S'), n('A'),
              s.attendance.length ? Math.round(n('H') / s.attendance.length * 100) + '%' : '-']]
          })} />
      ) : (
        <Table head={['Siswa', 'Level Saat Ini', 'Nilai Terbaru', 'Hasil', 'Jumlah Ujian']}
          rows={list.filter((s) => s.exams.length).map((s) => {
            const last = [...s.exams].sort((a, b) => a.id - b.id).at(-1)
            return [s.id, [s.name, s.status === 'Tamat' ? <Badge>Tamat</Badge> : <LevelBadge level={s.level} />, <span className="flex items-center gap-2">{last.score} <LevelBadge level={last.level} /></span>, <Badge>{last.score >= 7 ? 'Lulus' : 'Mengulang'}</Badge>, s.exams.length]]
          })} />
      )}
    </div>
  )
}

function AttendanceFix() {
  const [groups, setGroups] = useState([])
  const [gid, setGid] = useState('')
  const [rows, setRows] = useState([])
  const [date, setDate] = useState('')
  const [edit, setEdit] = useState({})
  const [msg, setMsg] = useState({ text: '', bad: false })

  useEffect(() => { supabase.from('groups').select('id, name').order('name').then(({ data }) => { setGroups(data ?? []); setGid(data?.[0]?.id ?? '') }) }, [])
  async function load(keepDate) {
    if (!gid) return
    const { data } = await supabase.from('attendance').select('date, student_id, status, students(name)').eq('group_id', gid).order('date', { ascending: false })
    setRows(data ?? [])
    setDate(keepDate && data?.some((r) => r.date === keepDate) ? keepDate : data?.[0]?.date ?? '')
    setEdit({})
  }
  useEffect(() => { load() }, [gid])

  const dates = [...new Set(rows.map((r) => r.date))]
  const day = rows.filter((r) => r.date === date)
  async function save() {
    const changed = day.filter((r) => edit[r.student_id] && edit[r.student_id] !== r.status).map((r) => ({ group_id: gid, date, student_id: r.student_id, status: edit[r.student_id] }))
    if (!changed.length) return setMsg({ text: 'Tidak ada perubahan untuk disimpan.', bad: false })
    const { error } = await supabase.from('attendance').upsert(changed)
    setMsg(error ? { text: error.message, bad: true } : { text: `${changed.length} data absensi telah dikoreksi.`, bad: false })
    if (!error) load(date)
  }

  return (
    <div className="max-w-xl space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <select className={input} value={gid} onChange={(e) => setGid(e.target.value)}>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
        <select className={input} value={date} onChange={(e) => { setDate(e.target.value); setEdit({}) }}>
          {!dates.length && <option value="">Belum ada absensi</option>}{dates.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      {day.map((r) => (
        <div key={r.student_id} className="flex items-center justify-between rounded-lg border border-line bg-white p-3">
          <span className="font-semibold">{r.students.name}</span>
          <select className="rounded-lg border border-line px-2 py-1" value={edit[r.student_id] ?? r.status} onChange={(e) => setEdit({ ...edit, [r.student_id]: e.target.value })}>
            <option value="H">Hadir</option><option value="I">Izin</option><option value="S">Sakit</option><option value="A">Alpa</option>
          </select>
        </div>
      ))}
      {msg.text && <p className={`text-sm font-semibold ${msg.bad ? 'text-danger' : ''}`}>{msg.text}</p>}
      {!!day.length && <button className={primary} onClick={save}><Save size={16} />Simpan Koreksi</button>}
    </div>
  )
}
