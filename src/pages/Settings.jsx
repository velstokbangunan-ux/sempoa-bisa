import { useEffect, useState } from 'react'
import { FilePlus, Save } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Badge, Table, Field, input, primary } from '../components/ui'
import { rp, tgl, today } from '../components/Invoices'

export default function Settings() {
  const [fee, setFee] = useState('')
  const [since, setSince] = useState('')
  const [accounts, setAccounts] = useState([])
  const [msg, setMsg] = useState({ text: '', bad: false })
  const say = (text, bad = false) => setMsg({ text, bad })

  async function load() {
    const [s, a] = await Promise.all([supabase.from('settings').select('*').eq('id', 1).single(), supabase.from('profiles').select('*').order('role').order('name')])
    if (s.data) { setFee(s.data.monthly_fee); setSince(s.data.effective_from) }
    setAccounts(a.data ?? [])
  }
  useEffect(() => { load() }, [])

  async function saveFee(e) {
    e.preventDefault()
    const { error } = await supabase.from('settings').update({ monthly_fee: Number(fee), effective_from: today() }).eq('id', 1)
    if (error) say(error.message, true); else { say(`Biaya bulanan diperbarui menjadi ${rp(fee)}. Tagihan yang sudah terbit tidak berubah.`); load() }
  }
  async function issue() {
    const { data, error } = await supabase.rpc('issue_invoices_now')
    say(error ? error.message : `${data} tagihan bulan ini telah diterbitkan.`, !!error)
  }

  return (
    <div className="max-w-3xl space-y-6">
      {msg.text && <p className={`rounded-lg p-3 font-semibold ${msg.bad ? 'bg-red-50 text-danger' : 'bg-brand/10'}`}>{msg.text}</p>}
      <form onSubmit={saveFee} className="space-y-3 rounded-xl border border-line bg-white p-5">
        <h2 className="text-lg font-bold">Biaya Bulanan</h2>
        <Field label="Nominal per bulan"><input className={input} type="number" min="1" step="1000" value={fee} onChange={(e) => setFee(e.target.value)} required /></Field>
        {since && <p className="text-sm text-muted">Berlaku sejak {tgl(since)}. Nominal tercatat pada setiap tagihan sehingga perubahan tidak memengaruhi tagihan yang sudah terbit. Jatuh tempo setiap tanggal 20.</p>}
        <button className={primary}><Save size={16} />Simpan Biaya</button>
      </form>
      <div className="space-y-3 rounded-xl border border-line bg-white p-5">
        <h2 className="text-lg font-bold">Penerbitan Tagihan</h2>
        <p className="text-sm text-muted">Tagihan diterbitkan untuk siswa aktif yang telah memiliki kelompok, satu tagihan per siswa setiap bulan. Siswa yang sudah memiliki tagihan pada bulan berjalan tidak diterbitkan ulang. Penerbitan otomatis setiap tanggal 1 memerlukan pg_cron (lihat <code>06_tahap5.sql</code>); tombol ini digunakan untuk penerbitan manual.</p>
        <button className={primary} onClick={issue}><FilePlus size={16} />Terbitkan Tagihan Bulan Ini</button>
      </div>
      <div>
        <h2 className="mb-2 text-lg font-bold">Akun</h2>
        <Table head={['Nama', 'Username', 'Peran', 'Status']} rows={accounts.map((a) => [a.id, [a.name, a.username, a.role, <Badge>{a.active ? 'Aktif' : 'Nonaktif'}</Badge>]])} />
      </div>
    </div>
  )
}
