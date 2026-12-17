import { useEffect, useState } from 'react'
import { Plus, Save, Trash2, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { checkPhoto, uploadPhoto, removePhoto } from '../lib/upload'
import { Modal, Field, Confirm, Spinner, Loading, input, btn, primary } from '../components/ui'

export default function KelolaGaleri() {
  const [list, setList] = useState(null)
  const [adding, setAdding] = useState(false)
  const [del, setDel] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase.from('gallery').select('*').order('id', { ascending: false })
    if (error) setError(error.message); else setList(data)
  }
  useEffect(() => { load() }, [])

  async function doDelete() {
    const g = del; setDel(null)
    await removePhoto(g.photo_path)
    const { error } = await supabase.from('gallery').delete().eq('id', g.id)
    if (error) setError(error.message); else load()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Foto yang ditambahkan di sini tampil pada halaman Galeri di situs publik. Empat foto terbaru juga tampil di Beranda.</p>
        <button className={primary} onClick={() => setAdding(true)}><Plus size={16} />Tambah Foto</button>
      </div>
      {error && <p className="font-semibold text-danger">{error}</p>}
      {!list ? <Loading /> : !list.length ? <p className="rounded-xl border border-line bg-white px-4 py-12 text-center text-sm text-muted">Belum ada foto.</p> : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((g) => (
            <figure key={g.id} className="relative overflow-hidden rounded-lg border border-line bg-white">
              <img src={g.photo_url} alt={g.caption ?? ''} className="aspect-[3/2] w-full object-cover" loading="lazy" />
              {g.caption && <figcaption className="px-3 py-2 text-sm">{g.caption}</figcaption>}
              <button className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-md bg-white/95 text-danger shadow transition-colors hover:bg-white" aria-label="Hapus foto" onClick={() => setDel(g)}><Trash2 size={16} /></button>
            </figure>
          ))}
        </div>
      )}
      {adding && <Add onClose={() => setAdding(false)} onSaved={() => { setAdding(false); load() }} />}
      {del && <Confirm danger title="Hapus foto?" text="Foto akan dihapus dari galeri di situs publik." yes="Ya, hapus" onNo={() => setDel(null)} onYes={doDelete} />}
    </div>
  )
}

function Add({ onClose, onSaved }) {
  const [files, setFiles] = useState([])
  const [caption, setCaption] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  function pick(e) {
    const chosen = [...e.target.files]
    const bad = chosen.map(checkPhoto).find(Boolean)
    if (bad) setMsg(bad); else { setFiles(chosen); setMsg('') }
  }

  async function save(e) {
    e.preventDefault()
    if (!files.length) return setMsg('Pilih minimal satu foto.')
    setBusy(true); setMsg('')
    try {
      for (const f of files) {
        const p = await uploadPhoto(f, 'galeri')
        const { error } = await supabase.from('gallery').insert({ caption: caption.trim() || null, photo_url: p.url, photo_path: p.path })
        if (error) { await removePhoto(p.path); throw error }
      }
      onSaved()
    } catch (err) {
      setMsg(err.message); setBusy(false)
    }
  }

  return (
    <Modal title="Tambah Foto">
      <form onSubmit={save} className="space-y-4">
        <div>
          <p className="text-sm font-medium">Foto (dapat memilih lebih dari satu)</p>
          <label className={`${btn} mt-1.5 cursor-pointer`}>Pilih foto<input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} /></label>
          {!!files.length && <p className="mt-2 text-sm text-muted">{files.length} foto dipilih.</p>}
        </div>
        <Field label="Keterangan (opsional, berlaku untuk semua foto yang dipilih)"><input className={input} value={caption} onChange={(e) => setCaption(e.target.value)} /></Field>
        {msg && <p className="text-sm font-semibold text-danger">{msg}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={btn} onClick={onClose}><X size={16} />Batal</button>
          <button className={primary} disabled={busy}>{busy ? <><Spinner />Mengunggah…</> : <><Save size={16} />Simpan</>}</button>
        </div>
      </form>
    </Modal>
  )
}
