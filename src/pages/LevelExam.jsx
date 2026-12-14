import { useEffect, useState } from 'react'
import { BadgeCheck, MapPin, Save, Undo2, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { LevelBadge, Badge, Table, Modal, Field, input, btn, primary, LEVEL } from '../components/ui'

export default function LevelExam({ profile }) {
  const [list, setList] = useState([])
  const [place, setPlace] = useState(null)
  const [sid, setSid] = useState('')
  const [score, setScore] = useState('')
  const [msg, setMsg] = useState({ text: '', bad: false })

  async function load() {
    const { data, error } = await supabase.from('students').select('*, groups!group_id(name), exams(id, level, score)').order('name')
    if (error) return setMsg({ text: error.message, bad: true })
    setList(data)
    setSid((cur) => (data.some((s) => String(s.id) === String(cur) && s.exam_ready) ? cur : data.find((s) => s.exam_ready && s.status === 'Aktif')?.id ?? ''))
  }
  useEffect(() => { load() }, [])

  const active = list.filter((s) => s.status === 'Aktif')
  const ready = active.filter((s) => s.exam_ready)
  const results = list.filter((s) => s.exams.length || s.exam_ready)

  async function toggle(s) {
    const { error } = await supabase.from('students').update({ exam_ready: !s.exam_ready }).eq('id', s.id)
    if (error) setMsg({ text: error.message, bad: true }); else load()
  }

  async function saveScore(e) {
    e.preventDefault()
    const { data, error } = await supabase.rpc('record_exam', { p_student: sid, p_score: Number(score) })
    if (error) return setMsg({ text: error.message, bad: true })
    const name = list.find((s) => String(s.id) === String(sid))?.name
    setScore('')
    setMsg({
      bad: false,
      text: data === 'ulang' ? `${name} memperoleh nilai di bawah KKM dan mengulang ujian pada level yang sama.`
        : data === 'tamat' ? `${name} lulus level Advance dan berstatus Tamat. Notifikasi telah dikirim kepada Owner.`
        : `${name} lulus dan naik ke ${LEVEL[data.split(':')[1]]}, serta menunggu penempatan kelompok. Notifikasi telah dikirim kepada Owner.`,
    })
    load()
  }

  return (
    <div className="space-y-6">
      {msg.text && <p className={`rounded-lg p-3 font-semibold ${msg.bad ? 'bg-red-50 text-danger' : 'bg-brand/10'}`}>{msg.text}</p>}
      <Table head={['Siswa', 'Level', 'Kelompok', 'Siap Ujian', 'Aksi']}
        rows={active.map((s) => [s.id, [s.name, <LevelBadge level={s.level} />, s.groups?.name ?? 'Menunggu kelompok', s.exam_ready ? <Badge>Siap ujian</Badge> : '-',
          <div className="flex gap-2">
            <button className={btn} onClick={() => toggle(s)}>{s.exam_ready ? <><Undo2 size={16} />Batalkan</> : <><BadgeCheck size={16} />Tandai Siap Ujian</>}</button>
            {!s.group_id && <button className={btn} onClick={() => setPlace(s)}><MapPin size={16} />Tempatkan</button>}
          </div>]])} />
      <form onSubmit={saveScore} className="max-w-lg space-y-3 rounded-xl border border-line bg-white p-5">
        <h2 className="text-lg font-bold">Catat Nilai Ujian Kenaikan Level</h2>
        <Field label="Siswa (berstatus siap ujian)">
          <select className={input} value={sid} onChange={(e) => setSid(e.target.value)} required>
            {!ready.length && <option value="">Belum ada siswa yang siap ujian</option>}
            {ready.map((s) => <option key={s.id} value={s.id}>{s.name} - {LEVEL[s.level]}</option>)}
          </select>
        </Field>
        <Field label="Nilai (0 sampai 10)">
          <input className={input} type="number" step="0.5" min="0" max="10" value={score} onChange={(e) => setScore(e.target.value)} required />
        </Field>
        <p className="text-sm text-muted">KKM 7. Siswa dengan nilai 7 atau lebih naik ke level berikutnya, sedangkan nilai di bawah 7 mengulang ujian pada level yang sama. Kelulusan pada level Advance menandakan siswa telah tamat.</p>
        <button className={primary} disabled={!sid}><Save size={16} />Simpan Nilai</button>
      </form>
      <div>
        <h2 className="mb-2 text-lg font-bold">Hasil Belajar Siswa</h2>
        <Table head={['Siswa', 'Level Saat Ini', 'Nilai Terbaru', 'Hasil', 'Jumlah Ujian']}
          rows={results.map((s) => {
            const last = [...s.exams].sort((a, b) => a.id - b.id).at(-1)
            return [s.id, [s.name, s.status === 'Tamat' ? <Badge>Tamat</Badge> : <LevelBadge level={s.level} />,
              last ? <span className="flex items-center gap-2">{last.score} <LevelBadge level={last.level} /></span> : '-', last ? <Badge>{last.score >= 7 ? 'Lulus' : 'Mengulang'}</Badge> : '-', s.exams.length]]
          })} />
      </div>
      {place && <Place student={place} profile={profile} onClose={() => setPlace(null)} onDone={() => { setPlace(null); load() }} />}
    </div>
  )
}

function Place({ student: s, profile, onClose, onDone }) {
  const [groups, setGroups] = useState([])
  const [gid, setGid] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    supabase.from('groups').select('id, name').eq('coach_id', profile.role === 'coach' ? profile.id : s.coach_id).eq('level', s.level).then(({ data }) => { setGroups(data ?? []); setGid(data?.[0]?.id ?? '') })
  }, [])
  async function save() {
    const { error } = await supabase.from('students').update({ group_id: gid }).eq('id', s.id)
    if (error) setError(error.message); else onDone()
  }
  return (
    <Modal title={`Tempatkan ${s.name}`}>
      <Field label={`Kelompok level ${LEVEL[s.level]}`}>
        <select className={input} value={gid} onChange={(e) => setGid(e.target.value)}>
          {!groups.length && <option value="">Belum ada kelompok pada level ini</option>}
          {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </Field>
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <div className="flex justify-end gap-2"><button className={btn} onClick={onClose}><X size={16} />Batal</button><button className={primary} disabled={!gid} onClick={save}><MapPin size={16} />Tempatkan</button></div>
    </Modal>
  )
}
