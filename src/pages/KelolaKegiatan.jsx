import { useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Save, Trash2, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { checkPhoto, uploadPhoto, removePhoto } from '../lib/upload'
import { Table, Modal, Field, Confirm, Spinner, input, btn, primary } from '../components/ui'

const tgl = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-')

export default function KelolaKegiatan() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState(null) // {} = baru
  const [del, setDel] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase.from('activities').select('*').order('activity_date', { ascending: false, nullsFirst: false }).order('id', { ascending: false })
    if (error) setError(error.message); else setList(data)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function doDelete() {
    const a = del; setDel(null)
    await removePhoto(a.photo_path)
    const { error } = await supabase.from('activities').delete().eq('id', a.id)
    if (error) setError(error.message); else load()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Kegiatan yang ditambahkan di sini tampil pada halaman Kegiatan di situs publik. Pengunjung dapat membuka deskripsi lengkap setiap kegiatan.</p>
        <button className={primary} onClick={() => setEdit({})}><Plus size={16} />Tambah Kegiatan</button>
      </div>
      {error && <p className="font-semibold text-danger">{error}</p>}
      <Table loading={loading} head={['Foto', 'Judul', 'Tanggal', 'Aksi']} empty="Belum ada kegiatan."
        rows={list.map((a) => [a.id, [
          a.photo_url ? <img src={a.photo_url} alt="" className="h-12 w-16 rounded object-cover" /> : '-',
          a.title, tgl(a.activity_date),
          <div className="flex gap-2"><button className={btn} onClick={() => setEdit(a)}><Pencil size={16} />Ubah</button><button className={btn} onClick={() => setDel(a)}><Trash2 size={16} />Hapus</button></div>]])} />
      {edit && <Form item={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load() }} />}
      {del && <Confirm danger title="Hapus kegiatan?" text={`Kegiatan “${del.title}” akan dihapus dari situs publik beserta fotonya.`} yes="Ya, hapus" onNo={() => setDel(null)} onYes={doDelete} />}
    </div>
  )
}

function Form({ item, onClose, onSaved }) {
  const [file, setFile] = useState(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : item.photo_url), [file])

  function pick(e) {
    const f = e.target.files?.[0]
    if (!f) return
    const bad = checkPhoto(f)
    if (bad) setMsg(bad); else { setFile(f); setMsg('') }
  }

  async function save(e) {
    e.preventDefault()
    setBusy(true); setMsg('')
    const f = Object.fromEntries(new FormData(e.target))
    try {
      let photo = { url: item.photo_url ?? null, path: item.photo_path ?? null }
      if (file) photo = await uploadPhoto(file, 'kegiatan')
      const row = { title: f.title.trim(), description: f.description.trim(), activity_date: f.activity_date || null, photo_url: photo.url, photo_path: photo.path }
      const { error } = item.id ? await supabase.from('activities').update(row).eq('id', item.id) : await supabase.from('activities').insert(row)
      if (error) throw error
      if (file && item.photo_path) await removePhoto(item.photo_path)
      onSaved()
    } catch (err) {
      setMsg(err.message); setBusy(false)
    }
  }

  return (
    <Modal title={item.id ? 'Ubah Kegiatan' : 'Tambah Kegiatan'} wide>
      <form onSubmit={save} className="space-y-4">
        <Field label="Judul kegiatan"><input className={input} name="title" defaultValue={item.title} required /></Field>
        <Field label="Tanggal kegiatan (opsional)"><input className={input} type="date" name="activity_date" defaultValue={item.activity_date ?? ''} /></Field>
        <Field label="Deskripsi"><textarea className={input} name="description" rows={6} defaultValue={item.description} required /></Field>
        <div>
          <p className="text-sm font-medium">Foto (JPG, PNG, atau WebP)</p>
          <div className="mt-1.5 flex items-center gap-4">
            {preview && <img src={preview} alt="" className="h-20 w-28 rounded object-cover" />}
            <label className={`${btn} cursor-pointer`}>{preview ? 'Ganti foto' : 'Pilih foto'}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} /></label>
          </div>
        </div>
        {msg && <p className="text-sm font-semibold text-danger">{msg}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={btn} onClick={onClose}><X size={16} />Batal</button>
          <button className={primary} disabled={busy}>{busy ? <><Spinner />Menyimpan…</> : <><Save size={16} />Simpan</>}</button>
        </div>
      </form>
    </Modal>
  )
}
