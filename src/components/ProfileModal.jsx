import { useMemo, useState } from 'react'
import { Camera, Save, Trash2, X } from 'lucide-react'
import { supabase, toEmail } from '../lib/supabase'
import { Spinner, Modal, Field, Avatar, input, btn, primary } from './ui'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']

function explain(err) {
  const m = err?.message ?? String(err)
  if (/update_my_profile|schema cache|Could not find the function/i.test(m)) return 'Fungsi penyimpanan profil belum tersedia pada basis data. Jalankan berkas 08_profil.sql.'
  if (/avatar_url/i.test(m)) return 'Kolom foto profil belum tersedia pada basis data. Jalankan berkas 08_profil.sql.'
  if (/bucket not found/i.test(m)) return 'Penyimpanan foto belum disiapkan. Jalankan berkas 08_profil.sql.'
  if (/row-level security|violates|not authorized|unauthorized/i.test(m)) return 'Izin pengunggahan foto belum lengkap. Jalankan ulang berkas 08_profil.sql.'
  if (/different from the old/i.test(m)) return 'Password baru harus berbeda dari password lama.'
  if (/at least \d+ characters/i.test(m)) return 'Password baru kurang dari panjang minimum.'
  return m
}

export default function ProfileModal({ profile, onProfile, onClose }) {
  const [name, setName] = useState(profile.name)
  const [file, setFile] = useState(null)
  const [removed, setRemoved] = useState(false)
  const [oldPw, setOldPw] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [msg, setMsg] = useState({ text: '', bad: false })
  const [busy, setBusy] = useState(false)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : removed ? null : profile.avatar_url), [file, removed, profile.avatar_url])
  const fail = (text) => setMsg({ text, bad: true })

  function pick(e) {
    const f = e.target.files?.[0]
    if (!f) return
    if (!TYPES.includes(f.type)) return fail('Format foto yang diterima adalah JPG, PNG, atau WebP.')
    if (f.size > 2 * 1024 * 1024) return fail('Ukuran foto maksimal 2 MB.')
    setFile(f); setRemoved(false); setMsg({ text: '', bad: false })
  }

  async function save(e) {
    e.preventDefault()
    if (name.trim().length < 2) return fail('Nama minimal 2 karakter.')
    const changePw = oldPw || pw || pw2
    if (changePw) {
      if (!oldPw) return fail('Password lama wajib diisi.')
      if (pw.length < 8) return fail('Password baru minimal 8 karakter.')
      if (pw !== pw2) return fail('Konfirmasi password tidak sesuai.')
    }
    setBusy(true)
    let saved = false
    try {
      if (changePw) {
        const check = await supabase.auth.signInWithPassword({ email: toEmail(profile.username), password: oldPw })
        if (check.error) throw new Error('Password lama salah.')
      }
      let avatar = removed ? null : profile.avatar_url ?? null
      if (file) {
        const path = `${profile.id}/avatar`
        const up = await supabase.storage.from('avatars').upload(path, file, { upsert: true, contentType: file.type })
        if (up.error) throw up.error
        avatar = `${supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl}?v=${Date.now()}`
      }
      const { data, error } = await supabase.rpc('update_my_profile', { p_name: name.trim(), p_avatar: avatar })
      if (error) throw error
      onProfile(data)
      saved = true
      if (changePw) {
        const upd = await supabase.auth.updateUser({ password: pw })
        if (upd.error) throw upd.error
      }
      setFile(null); setRemoved(false); setOldPw(''); setPw(''); setPw2('')
      setMsg({ text: 'Perubahan telah disimpan.', bad: false })
    } catch (err) {
      const text = explain(err)
      fail(saved ? `Nama dan foto telah disimpan, tetapi password gagal diperbarui: ${text}` : text)
    }
    setBusy(false)
  }

  return (
    <Modal title="Profil">
      <form onSubmit={save} className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar profile={{ ...profile, name, avatar_url: preview }} className="h-16 w-16 text-lg" />
          <div className="flex flex-wrap gap-2">
            <label className={`${btn} cursor-pointer`}><Camera size={16} />Ubah foto<input type="file" accept={TYPES.join(',')} className="sr-only" onChange={pick} /></label>
            {preview && <button type="button" className={btn} onClick={() => { setFile(null); setRemoved(true) }}><Trash2 size={16} />Hapus foto</button>}
          </div>
        </div>
        <Field label="Nama"><input className={input} value={name} onChange={(e) => setName(e.target.value)} required /></Field>
        <p className="text-sm text-muted">Username <span className="font-medium text-ink">{profile.username}</span> · Peran <span className="font-medium capitalize text-ink">{profile.role}</span></p>
        <fieldset className="space-y-3 border-t border-line pt-4">
          <legend className="text-sm font-semibold">Ganti password <span className="font-normal text-muted">(kosongkan bila tidak diganti)</span></legend>
          <Field label="Password lama"><input className={input} type="password" autoComplete="current-password" value={oldPw} onChange={(e) => setOldPw(e.target.value)} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Password baru"><input className={input} type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
            <Field label="Ulangi password baru"><input className={input} type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></Field>
          </div>
        </fieldset>
        {msg.text && <p role="status" className={`text-sm font-medium ${msg.bad ? 'text-danger' : 'text-ok'}`}>{msg.text}</p>}
        <div className="flex justify-end gap-2"><button type="button" className={btn} onClick={onClose}><X size={16} />Tutup</button><button className={primary} disabled={busy}>{busy ? <><Spinner />Menyimpan…</> : <><Save size={16} />Simpan</>}</button></div>
      </form>
    </Modal>
  )
}
