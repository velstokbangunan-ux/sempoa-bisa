import { useEffect, useState } from 'react'
import { Save, Send, UserCheck, UserPlus, UserX, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Badge, Field, LEVEL, LTONE, Modal, Spinner, StatusButton, Table, btn, danger, input, primary } from '../components/ui'

const age = (d) => {
  const b = new Date(d + 'T00:00:00'), t = new Date()
  const passed = t >= new Date(t.getFullYear(), b.getMonth(), b.getDate())
  return t.getFullYear() - b.getFullYear() - (passed ? 0 : 1)
}
const suggest = (a) => (a <= 4 ? 'J1' : a <= 6 ? 'J2' : 'FD')

export default function Students({ profile }) {
  const owner = profile.role !== 'coach'
  const [list, setList] = useState([])
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState(null) // {} = baru
  const [error, setError] = useState('')
  const [statusFor, setStatusFor] = useState(null)
  const [loading, setLoading] = useState(true)

  async function load() {
    const { data, error } = await supabase.from('students').select('*, groups!group_id(name), invoices(id, period, amount, paid_at), attendance(status)').order('name')
    if (error) setError(error.message)
    else setList(data)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between gap-3">
        <input className={`${input} max-w-xs`} placeholder="Cari nama siswa" value={q} onChange={(e) => setQ(e.target.value)} />
        {profile.role !== 'owner' && <button className={primary} onClick={() => setEdit({})}><UserPlus size={16} />Tambah Siswa</button>}
      </div>
      {error && <p className="font-semibold text-danger">{error}</p>}
      <Table loading={loading} head={['Nama', 'Usia', 'Level', 'Kelompok', 'Wali', 'Status']}
        rows={list.filter((s) => s.name.toLowerCase().includes(q.toLowerCase())).map((s) => [s.id,
          [s.name, `${age(s.birth_date)} th`, <Badge tone={LTONE[s.level]}>{LEVEL[s.level]}</Badge>, s.groups?.name ?? (s.status === 'Aktif' ? 'Menunggu kelompok' : '-'), s.guardian, (['Aktif', 'Cuti', 'Berhenti'].includes(s.status) || (owner && s.status === 'Menunggu persetujuan'))
            ? <StatusButton label={s.status === 'Menunggu persetujuan' ? 'Proses persetujuan' : 'Ubah status'} onClick={(e) => { e.stopPropagation(); setStatusFor(s) }}><Badge>{s.status}</Badge></StatusButton>
            : <Badge>{s.status}</Badge>],
          () => setEdit(s)])} />
      {statusFor && (statusFor.status === 'Menunggu persetujuan' ? <AgeDialog student={statusFor} onClose={() => setStatusFor(null)} onDone={() => { setStatusFor(null); load() }} /> : <StatusDialog student={statusFor} onClose={() => setStatusFor(null)} onDone={() => { setStatusFor(null); load() }} />)}
      {edit && <StudentForm student={edit} profile={profile} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load() }} />}
    </div>
  )
}

function StudentForm({ student: s, profile, onClose, onSaved }) {
  const isNew = !s.id, owner = profile.role !== 'coach'
  const [birth, setBirth] = useState(s.birth_date ?? '')
  const [level, setLevel] = useState(s.level ?? 'J1')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [coaches, setCoaches] = useState([])
  useEffect(() => { if (profile.role === 'admin' && !s.id) supabase.from('profiles').select('id, name').eq('role', 'coach').eq('active', true).order('name').then(({ data }) => setCoaches(data ?? [])) }, [])
  const young = birth && age(birth) < 3
  const att = s.attendance ?? []

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    const data = Object.fromEntries(new FormData(e.target))
    const query = isNew
      ? supabase.from('students').insert({ ...data, coach_id: profile.role === 'admin' ? data.coach_id : profile.id, ...(profile.role === 'admin' && young ? { status: 'Menunggu persetujuan' } : {}) })
      : supabase.from('students').update(data).eq('id', s.id)
    const { error } = await query
    setBusy(false)
    if (error) setError(error.message)
    else onSaved()
  }
  const text = (label, name, required = true) => (
    <Field label={label}><input className={input} name={name} defaultValue={s[name] ?? ''} required={required} /></Field>
  )

  return (
    <Modal title={isNew ? 'Pendaftaran Siswa Baru' : s.name}>
      <form onSubmit={save} className="space-y-3">
        {text('Nama Anak', 'name')}
        {isNew && profile.role === 'admin' && <Field label="Coach pembina"><select className={input} name="coach_id" required>{coaches.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}
        {(isNew || owner) && <>
          <Field label="Tanggal Lahir">
            <input className={input} type="date" name="birth_date" required value={birth}
              onChange={(e) => { setBirth(e.target.value); if (isNew && e.target.value) setLevel(suggest(age(e.target.value))) }} />
          </Field>
          <Field label="Level">
            <select className={input} name="level" value={level} onChange={(e) => setLevel(e.target.value)}>
              {Object.entries(LEVEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
        </>}
                {text('Nama Orang Tua / Wali', 'guardian')}
        {text('WhatsApp Wali', 'whatsapp')}
        {text('Alamat', 'address', false)}
        {isNew && young && <p className="text-sm font-semibold text-danger">Usia di bawah 3 tahun memerlukan persetujuan Owner.</p>}
        {!isNew && <div className="text-sm">
          <p><b>Kehadiran:</b> {att.length ? Math.round(att.filter((a) => a.status === 'H').length / att.length * 100) + '%' : '-'}</p>
          {s.invoices.map((i) => <p key={i.id}>{i.period.slice(0, 7)}: Rp{i.amount.toLocaleString('id-ID')} ({i.paid_at ? 'Lunas' : 'Belum lunas'})</p>)}
        </div>}
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={btn} onClick={onClose}><X size={16} />Batal</button>
          <button className={primary} disabled={busy}>{busy ? <><Spinner />Menyimpan…</> : isNew && young ? <><Send size={16} />Ajukan ke Owner</> : <><Save size={16} />Simpan</>}</button>
        </div>
      </form>
    </Modal>
  )
}

const OPTIONS = {
  Aktif: [['Cuti', 'Cuti (berhenti sementara)'], ['Berhenti', 'Berhenti (tidak melanjutkan)']],
  Cuti: [['Aktif', 'Aktif kembali'], ['Berhenti', 'Berhenti (tidak melanjutkan)']],
  Berhenti: [['Aktif', 'Aktif kembali']],
}

// klik status siswa: pilih status baru, lalu konfirmasi
function StatusDialog({ student: s, onClose, onDone }) {
  const options = OPTIONS[s.status]
  const [to, setTo] = useState(options[0][0])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const activate = to === 'Aktif'

  async function submit() {
    setBusy(true)
    const { error } = await supabase.rpc('set_student_status', { p_student: s.id, p_status: to })
    setBusy(false)
    if (error) setError(error.message); else onDone()
  }

  return (
    <Modal title={activate ? `Aktifkan kembali ${s.name}?` : `Nonaktifkan ${s.name}?`}>
      {options.length > 1 && (
        <Field label="Ubah status menjadi">
          <select className={input} value={to} onChange={(e) => setTo(e.target.value)}>
            {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
      )}
      <p className="text-sm text-muted">
        {activate
          ? 'Siswa kembali berstatus Aktif dan perlu ditempatkan pada kelompok.'
          : 'Siswa akan dikeluarkan dari kelompok dan penandaan siap ujian dibatalkan. Data dan riwayat siswa tetap tersimpan, dan status dapat diaktifkan kembali.'}
      </p>
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <div className="flex justify-end gap-2">
        <button className={btn} onClick={onClose}><X size={16} />Batal</button>
        <button className={activate ? primary : danger} disabled={busy} onClick={submit}>
          {busy ? <><Spinner />Memproses…</> : activate ? <><UserCheck size={16} />Ya, aktifkan</> : <><UserX size={16} />Ya, nonaktifkan</>}
        </button>
      </div>
    </Modal>
  )
}

// persetujuan siswa di bawah 3 tahun: Setujui atau Tolak
function AgeDialog({ student: s, onClose, onDone }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function decide(ok) {
    setBusy(true)
    const { error } = await supabase.rpc('decide_student_age', { p_student: s.id, p_ok: ok })
    setBusy(false)
    if (error) setError(error.message); else onDone()
  }

  return (
    <Modal title={`Persetujuan ${s.name}`}>
      <p className="text-sm text-muted">Siswa berusia di bawah 3 tahun sehingga memerlukan persetujuan Owner. Bila disetujui, siswa berstatus Aktif dan dapat ditempatkan ke kelompok. Bila ditolak, status menjadi Ditolak.</p>
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <div className="flex justify-end gap-2">
        <button className={btn} onClick={onClose}><X size={16} />Tutup</button>
        <button className={danger} disabled={busy} onClick={() => decide(false)}><UserX size={16} />Tolak</button>
        <button className={primary} disabled={busy} onClick={() => decide(true)}>{busy ? <><Spinner />Memproses…</> : <><UserCheck size={16} />Setujui</>}</button>
      </div>
    </Modal>
  )
}
