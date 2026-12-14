import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Field, input, primary } from '../components/ui'
import { fmtSchedule } from './Groups'

const STATUS = [['H', 'Hadir'], ['I', 'Izin'], ['S', 'Sakit'], ['A', 'Alpa']]
const today = () => new Date().toLocaleDateString('sv-SE')

export default function Attendance({ profile }) {
  const [groups, setGroups] = useState([])
  const [gid, setGid] = useState('')
  const [date, setDate] = useState(today())
  const [students, setStudents] = useState([])
  const [saved, setSaved] = useState(null) // null = belum diabsen, objek = terkunci
  const [marks, setMarks] = useState({})
  const [msg, setMsg] = useState('')

  useEffect(() => {
    (profile.role === 'coach' ? supabase.from('groups').select('*').eq('coach_id', profile.id).order('name') : supabase.from('groups').select('*').order('name')).then(({ data }) => {
      setGroups(data ?? []); setGid(data?.[0]?.id ?? '')
    })
  }, [])

  async function load() {
    if (!gid) return
    const [s, a] = await Promise.all([
      supabase.from('students').select('id, name').eq('group_id', gid).eq('status', 'Aktif').order('name'),
      supabase.from('attendance').select('student_id, status').eq('group_id', gid).eq('date', date),
    ])
    setStudents(s.data ?? [])
    setSaved(a.data?.length ? Object.fromEntries(a.data.map((r) => [r.student_id, r.status])) : null)
    setMarks(Object.fromEntries((s.data ?? []).map((x) => [x.id, 'H'])))
    setMsg('')
  }
  useEffect(() => { load() }, [gid, date])

  async function save() {
    const rows = students.map((s) => ({ group_id: gid, date, student_id: s.id, status: marks[s.id] }))
    const { error } = await supabase.from('attendance').insert(rows)
    if (error) setMsg(error.message); else load()
  }

  const group = groups.find((g) => String(g.id) === String(gid))
  const view = saved ?? marks
  return (
    <div className="max-w-xl space-y-6">
      {!groups.length && <p className="text-muted">Anda belum memiliki kelompok.</p>}
      {!!groups.length && <>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Kelompok">
            <select className={input} value={gid} onChange={(e) => setGid(e.target.value)}>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
          </Field>
          <Field label="Tanggal"><input className={input} type="date" max={today()} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></Field>
        </div>
        <p className="text-sm">Jadwal: {fmtSchedule(group.schedule)}</p>
        {saved && <p className="rounded-lg bg-brand/10 p-3 text-sm font-semibold">Absensi pada tanggal ini telah disimpan dan tidak dapat diubah. Koreksi dilakukan oleh Owner.</p>}
        <div className="rounded-xl border border-line bg-white">
          {(saved ? students.filter((s) => saved[s.id]) : students).map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-3 last:border-0">
              <span className="font-semibold">{s.name}</span>
              <div className="flex gap-1">
                {STATUS.map(([k, label]) => (
                  <label key={k} className={`cursor-pointer rounded-lg border px-2 py-1 text-sm font-semibold ${view[s.id] === k ? 'border-line bg-brand text-white' : 'border-line'}`}>
                    <input type="radio" className="sr-only" name={`a${s.id}`} disabled={!!saved} checked={view[s.id] === k} onChange={() => setMarks({ ...marks, [s.id]: k })} />{label}
                  </label>
                ))}
              </div>
            </div>
          ))}
          {!students.length && <p className="p-3 text-muted">Kelompok ini belum memiliki siswa aktif.</p>}
        </div>
        {msg && <p className="text-sm font-semibold text-danger">{msg}</p>}
        {!saved && !!students.length && <button className={primary} onClick={save}><Save size={16} />Simpan Absensi</button>}
      </>}
    </div>
  )
}
