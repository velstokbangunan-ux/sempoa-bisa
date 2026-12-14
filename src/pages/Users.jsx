import { useEffect, useState } from 'react'
import { UserPlus, Save, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Table, Modal, Field, Badge, StatusButton, Confirm, Spinner, input, btn, primary } from '../components/ui'

const ROLE = { admin: ['Admin', 'red'], owner: ['Owner', 'blue'], coach: ['Coach', 'green'] }

export default function Users({ profile }) {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [toggle, setToggle] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase.from('profiles').select('*').order('role').order('name')
    if (error) setError(error.message); else setList(data)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function doToggle() {
    const { error } = await supabase.from('profiles').update({ active: !toggle.active }).eq('id', toggle.id)
    setToggle(null)
    if (error) setError(error.message); else load()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Daftar seluruh akun beserta perannya. Akun Coach dikelola melalui menu Data Coach.</p>
        <button className={primary} onClick={() => setAdding(true)}><UserPlus size={16} />Tambah Owner</button>
      </div>
      {error && <p className="font-semibold text-danger">{error}</p>}
      <Table loading={loading} head={['Nama', 'Username', 'Peran', 'Status']}
        rows={list.map((u) => [u.id, [u.name, u.username, <Badge tone={ROLE[u.role][1]}>{ROLE[u.role][0]}</Badge>,
          u.role === 'owner' && u.id !== profile.id
            ? <StatusButton label={u.active ? 'Nonaktifkan owner' : 'Aktifkan owner'} onClick={() => setToggle(u)}><Badge>{u.active ? 'Aktif' : 'Nonaktif'}</Badge></StatusButton>
            : <Badge>{u.active ? 'Aktif' : 'Nonaktif'}</Badge>]])} />
      {adding && <AddOwner onClose={() => setAdding(false)} onSaved={() => { setAdding(false); load() }} />}
      {toggle && <Confirm danger={toggle.active} title={`${toggle.active ? 'Nonaktifkan' : 'Aktifkan'} ${toggle.name}?`}
        text={toggle.active ? 'Owner ini tidak dapat mengakses aplikasi hingga diaktifkan kembali. Data tetap tersimpan.' : 'Owner ini dapat kembali mengakses aplikasi.'}
        yes={toggle.active ? 'Ya, nonaktifkan' : 'Ya, aktifkan'} onNo={() => setToggle(null)} onYes={doToggle} />}
    </div>
  )
}

function AddOwner({ onClose, onSaved }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    const data = Object.fromEntries(new FormData(e.target))
    const { error } = await supabase.functions.invoke('create-coach', { body: { ...data, role: 'owner' } })
    if (!error) return onSaved()
    const detail = await error.context?.json?.().catch(() => null)
    setError(detail?.error ?? error.message)
    setBusy(false)
  }

  return (
    <Modal title="Tambah Owner">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Nama"><input className={input} name="name" required /></Field>
        <Field label="Username"><input className={input} name="username" pattern="[a-z0-9_]{3,}" title="Minimal 3 karakter berupa huruf kecil, angka, atau garis bawah (_)." required /></Field>
        <Field label="Password"><input className={input} name="password" type="password" minLength={8} autoComplete="new-password" required /></Field>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={btn} onClick={onClose}><X size={16} />Batal</button>
          <button className={primary} disabled={busy}>{busy ? <><Spinner />Menyimpan…</> : <><Save size={16} />Simpan</>}</button>
        </div>
      </form>
    </Modal>
  )
}
