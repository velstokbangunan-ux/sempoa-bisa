import { Badge, Table } from './ui'

const d = (x, o) => new Date(x + 'T00:00:00').toLocaleDateString('id-ID', o)
export const rp = (n) => 'Rp' + Number(n).toLocaleString('id-ID')
export const today = () => new Date().toLocaleDateString('sv-SE')
export const bulan = (x) => d(x, { month: 'long', year: 'numeric' })
export const tgl = (x) => d(x, { day: 'numeric', month: 'short', year: 'numeric' })
export const status = (i) => (i.paid_at ? 'Lunas' : i.due_date < today() ? 'Terlambat' : 'Belum Lunas')

export function InvoiceTable({ rows, action }) {
  const sorted = [...rows].sort((a, b) => (status(b) === 'Terlambat') - (status(a) === 'Terlambat') || a.due_date.localeCompare(b.due_date))
  return (
    <Table head={['Siswa', 'Bulan', 'Jumlah', 'Jatuh Tempo', 'Status', ...(action ? ['Aksi'] : [])]}
      rows={sorted.map((i) => [i.id, [i.students.name, bulan(i.period), rp(i.amount), tgl(i.due_date),
        <span><Badge>{status(i)}</Badge>{!i.paid_at && i.correction && <small className="block font-normal text-muted">{i.correction}</small>}</span>,
        ...(action ? [action(i)] : [])]])} />
  )
}
