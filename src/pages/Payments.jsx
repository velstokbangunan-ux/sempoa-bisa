import { useEffect, useState } from 'react'
import { Banknote, MessageCircle, Save, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Modal, Field, input, btn, primary } from '../components/ui'
import { InvoiceTable, rp, bulan, tgl, status } from '../components/Invoices'

const FILTER = { unpaid: 'Belum dibayar', late: 'Terlambat', paid: 'Lunas', all: 'Semua' }
const waNo = (w) => { const n = String(w).replace(/\D/g, ''); return n.startsWith('0') ? '62' + n.slice(1) : n }

export default function Payments() {
  const [list, setList] = useState([])
  const [f, setF] = useState('unpaid')
  const [modal, setModal] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase.from('invoices').select('*, students(name, guardian, whatsapp), remind:profiles!reminded_by(name)')
    if (error) setError(error.message); else setList(data)
  }
  useEffect(() => { load() }, [])
  const rows = list.filter((i) => f === 'all' || (f === 'unpaid' ? !i.paid_at : f === 'paid' ? i.paid_at : status(i) === 'Terlambat'))
  const done = () => { setModal(null); load() }

  return (
    <div className="space-y-6">
      <select className={`${input} max-w-xs`} value={f} onChange={(e) => setF(e.target.value)}>
        {Object.entries(FILTER).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      {error && <p className="font-semibold text-danger">{error}</p>}
      <InvoiceTable rows={rows} action={(i) => i.paid_at ? <span className="text-sm">{i.method}, {tgl(i.paid_at)}</span> : (
        <div className="flex gap-2">
          <button className={btn} onClick={() => setModal({ type: 'pay', i })}><Banknote size={16} />Catat Bayar</button>
          {status(i) === 'Terlambat' && <button className={btn} onClick={() => setModal({ type: 'chat', i })}><MessageCircle size={16} />Chat</button>}
        </div>)} />
      {modal?.type === 'pay' && <Pay i={modal.i} onClose={() => setModal(null)} onDone={done} />}
      {modal?.type === 'chat' && <Chat i={modal.i} onClose={() => setModal(null)} onDone={done} />}
    </div>
  )
}

function Pay({ i, onClose, onDone }) {
  const [method, setMethod] = useState('Tunai')
  const [error, setError] = useState('')
  async function save() {
    const { error } = await supabase.rpc('pay_invoice', { p_id: i.id, p_method: method })
    if (error) setError(error.message); else onDone()
  }
  return (
    <Modal title="Catat Pembayaran">
      <p className="text-sm">{i.students.name} · {bulan(i.period)}</p>
      <Field label="Jumlah (dibayar penuh)"><input className={input} disabled value={rp(i.amount)} /></Field>
      <Field label="Metode"><select className={input} value={method} onChange={(e) => setMethod(e.target.value)}><option>Tunai</option><option>Transfer</option></select></Field>
      <p className="text-sm text-muted">Pembayaran dilakukan secara penuh dan tidak dapat dicicil.</p>
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <div className="flex justify-end gap-2"><button className={btn} onClick={onClose}><X size={16} />Batal</button><button className={primary} onClick={save}><Save size={16} />Simpan Pembayaran</button></div>
    </Modal>
  )
}

function Chat({ i, onClose, onDone }) {
  const s = i.students
  const [msg, setMsg] = useState(`Yth. Bapak/Ibu ${s.guardian}, kami dari Sempoa Bisa menginformasikan bahwa biaya les ${s.name} periode ${bulan(i.period)} sebesar ${rp(i.amount)} telah jatuh tempo pada ${tgl(i.due_date)} dan belum kami terima. Mohon kesediaan Bapak/Ibu untuk segera melakukan pembayaran. Terima kasih.`)
  const days = i.reminded_at ? (Date.now() - new Date(i.reminded_at)) / 864e5 : null
  return (
    <Modal title="Chat Orang Tua">
      <p className="text-sm">{s.guardian} · WhatsApp {s.whatsapp}</p>
      {i.reminded_at && <p className={`text-sm ${days < 3 ? 'font-semibold text-danger' : 'text-muted'}`}>
        Terakhir diingatkan {tgl(i.reminded_at.slice(0, 10))} oleh {i.remind?.name}{days < 3 ? ' (kurang dari 3 hari yang lalu). Pastikan pengingat ini memang diperlukan.' : '.'}</p>}
      <Field label="Pesan (dapat disunting sebelum dikirim)"><textarea className={input} rows={6} value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>
      <div className="flex justify-end gap-2">
        <button className={btn} onClick={onClose}><X size={16} />Tutup</button>
        <a className={primary} target="_blank" rel="noopener noreferrer" href={`https://wa.me/${waNo(s.whatsapp)}?text=${encodeURIComponent(msg)}`}
          onClick={() => supabase.rpc('log_reminder', { p_id: i.id }).then(onDone)}><MessageCircle size={16} />Buka WhatsApp</a>
      </div>
    </Modal>
  )
}
