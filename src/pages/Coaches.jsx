import { useEffect, useState } from 'react'
import { Save, UserCheck, UserPlus, UserX, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Badge, Confirm, Field, Modal, StatusButton, Table, btn, input, primary } from '../components/ui'

export default function Coaches() {
  const [list, setList] = useState([])
  const [modal, setModal] = useState(null) // 'new' atau coach yang dinonaktifkan
  const [error, setError] = useState('')
  const [reactivate, setReactivate] = useState(null)

  async function load() {
    const { data, error } = await supabase.from('profiles').select('*, groups!coach_id(name), students!coach_id(id)').eq('role', 'coach').order('name')
    if (error) setError(error.message)
    else setList(data)
  }
  useEffect(() => { load() }, [])
  const close = () => { setModal(null); setError('') }
  const done = () => { close(); load() }

  function toggle(c) {
    if (c.active) setModal(c); else setReactivate(c)
  }

  async function doActivate() {
    const { error } = await supabase.from('profiles').update({ active: true }).eq('id', reactivate.id)
    setReactivate(null)
    if (error) setError(error.message); else load()
  }

  async function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    const { error } = modal === 'new'
      ? await supabase.functions.invoke('create-coach', { body: data })
      : await supabase.rpc('deactivate_coach', { target: modal.id, receiver: data.receiver || null })
    if (!error) return done()
    const detail = await error.context?.json?.().catch(() => null)
    setError(detail?.error ?? error.message)
  }

  const others = list.filter((c) => c.active && c.id !== modal?.id)
  return (
    <div className="space-y-6">
      <div className="flex justify-end"><button className={primary} onClick={() => setModal('new')}><UserPlus size={16} />Tambah Coach</button></div>
      {error && !modal && <p className="font-semibold text-danger">{error}</p>}
      <Table head={['Coach', 'Username', 'Kelompok', 'Siswa', 'Status']}
        rows={list.map((c) => [c.id, [c.name, c.username, c.groups.map((g) => g.name).join(', ') || '-', c.students.length,
          <StatusButton label={c.active ? 'Nonaktifkan coach' : 'Aktifkan coach'} onClick={() => toggle(c)}><Badge>{c.active ? 'Aktif' : 'Nonaktif'}</Badge></StatusButton>]])} />
      {reactivate && <Confirm title={`Aktifkan ${reactivate.name}?`} text="Coach dapat kembali mengakses aplikasi. Kelompok dan siswa yang telah dipindahkan tidak dikembalikan secara otomatis." yes="Ya, aktifkan" onNo={() => setReactivate(null)} onYes={doActivate} />}
      {modal && <Modal title={modal === 'new' ? 'Tambah Coach' : `Nonaktifkan ${modal.name}?`}>
        <form onSubmit={submit} className="space-y-3">
          {modal === 'new' ? <>
            <Field label="Nama"><input className={input} name="name" required /></Field>
            <Field label="Username"><input className={input} name="username" pattern="[a-z0-9_]{3,}" title="Minimal 3 karakter berupa huruf kecil, angka, atau garis bawah (_)." required /></Field>
            <Field label="Password"><input className={input} name="password" type="password" minLength={8} required /></Field>
          </> : <Field label="Serahkan kelompok dan siswa kepada">
            <select className={input} name="receiver">
              {others.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>}
          {error && <p className="text-sm font-semibold text-danger">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className={btn} onClick={close}><X size={16} />Batal</button>
            <button className={primary}>{modal === 'new' ? <><Save size={16} />Simpan</> : <><UserX size={16} />Ya, nonaktifkan</>}</button>
          </div>
        </form>
      </Modal>}
    </div>
  )
}
