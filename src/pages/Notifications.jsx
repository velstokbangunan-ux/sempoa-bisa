import { useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { LevelBadge, Badge, Table, btn, LEVEL } from '../components/ui'

const NEXT = { Baru: 'Sedang disiapkan', 'Sedang disiapkan': 'Sudah diberikan' }
const date = (d) => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

export default function Notifications() {
  const [list, setList] = useState([])
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase.from('notifications').select('*, students(name)').order('id', { ascending: false })
    if (error) setError(error.message); else setList(data)
  }
  useEffect(() => { load() }, [])

  async function act(n, approve) {
    const { error } = n.type === 'usia'
      ? await supabase.rpc('decide_age', { p_notif: n.id, p_ok: approve })
      : await supabase.from('notifications').update({ status: NEXT[n.status], ...(NEXT[n.status] === 'Sudah diberikan' && { given_at: new Date().toLocaleDateString('sv-SE') }) }).eq('id', n.id)
    if (error) setError(error.message); else { setError(''); load() }
  }

  return (
    <div className="space-y-3">
      {error && <p className="font-semibold text-danger">{error}</p>}
      <Table head={['Jenis', 'Siswa', 'Keterangan', 'Tanggal', 'Status', 'Aksi']}
        rows={list.map((n) => [n.id, [
          n.type === 'usia' ? 'Persetujuan usia' : 'Sertifikat', n.students.name,
          n.type === 'usia' ? 'Usia di bawah 3 tahun, menunggu persetujuan Owner' : n.graduated ? 'Menyelesaikan program, berhak menerima sertifikat' : <span className="flex items-center gap-1.5">Lulus <LevelBadge level={n.level} />, berhak menerima sertifikat</span>,
          n.given_at ? `${date(n.created_at)} (diberikan ${date(n.given_at)})` : date(n.created_at), <Badge>{n.status}</Badge>,
          n.type === 'usia'
            ? n.status === 'Baru' && <div className="flex gap-2"><button className={btn} onClick={() => act(n, true)}><Check size={16} />Setujui</button><button className={btn} onClick={() => act(n, false)}><X size={16} />Tolak</button></div>
            : NEXT[n.status] && <button className={btn} onClick={() => act(n)}><Check size={16} />Tandai {NEXT[n.status]}</button>,
        ]])} />
      <p className="text-sm text-muted">Sertifikat disiapkan dan diserahkan oleh Owner di luar aplikasi. Status pada halaman ini mencatat tahapan proses hingga sertifikat diserahkan.</p>
    </div>
  )
}
