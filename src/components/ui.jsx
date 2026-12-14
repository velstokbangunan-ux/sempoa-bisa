import { useEffect, useState } from 'react'
import { Check, ChevronDown, ChevronLeft, ChevronRight, Undo2, X } from 'lucide-react'

export const input = 'mt-1.5 min-h-10 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:bg-slate-50 disabled:text-muted'
const base = 'inline-flex h-9 items-center justify-center gap-2 rounded px-3.5 text-sm font-medium transition active:translate-y-0.5 disabled:pointer-events-none disabled:translate-y-0 disabled:border-slate-200 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none'
export const btn = `${base} border border-line bg-white text-ink shadow-[0_3px_0_0_#CBD5E1] hover:bg-slate-50 active:shadow-[0_1px_0_0_#CBD5E1]`
export const primary = `${base} bg-brand text-white shadow-[0_3px_0_0_#1E40AF] hover:bg-brand-dark active:shadow-[0_1px_0_0_#1E40AF]`
export const danger = `${base} border border-danger/30 bg-danger/10 text-danger shadow-[0_3px_0_0_#DC262655] hover:bg-danger/15 active:shadow-[0_1px_0_0_#DC262655]`
export const LEVEL = { J1: 'Junior 1', J2: 'Junior 2', FD: 'Foundation', IM: 'Intermediate', AD: 'Advance' }
export const LBAR = { J1: 'border-l-ok', J2: 'border-l-ok', FD: 'border-l-danger', IM: 'border-l-brand', AD: 'border-l-warn' }

export const TONE = { green: 'border-ok/50 text-[#0E7A5C]', orange: 'border-warn/60 text-[#A15C07]', red: 'border-danger/50 text-[#B91C1C]', blue: 'border-brand/50 text-brand-dark', gray: 'border-slate-300 text-muted' }
export const LTONE = { J1: 'green', J2: 'green', FD: 'red', IM: 'blue', AD: 'orange' }
const AUTO = { Aktif: 'green', Lunas: 'green', Lulus: 'green', Disetujui: 'green', 'Sudah diberikan': 'green',
  Cuti: 'orange', 'Belum Lunas': 'orange', Mengulang: 'orange', 'Siap ujian': 'orange', Baru: 'orange',
  Berhenti: 'red', Ditolak: 'red', Terlambat: 'red', Nonaktif: 'red',
  Tamat: 'blue', 'Menunggu persetujuan': 'blue', 'Sedang disiapkan': 'blue', 'Menunggu kelompok': 'blue' }
export const Badge = ({ children, tone }) => (
  <span className={`mr-0.5 inline-flex items-center rounded-[3px] border bg-white px-2 py-0.5 text-xs font-semibold ${TONE[tone ?? AUTO[children] ?? 'gray']}`}>{children}</span>
)

export const LevelBadge = ({ level }) => <Badge tone={LTONE[level]}>{LEVEL[level]}</Badge>

export function Avatar({ profile, className = 'h-8 w-8 text-xs' }) {
  if (profile.avatar_url) return <img src={profile.avatar_url} alt="" className={`${className} rounded-full object-cover`} />
  const initials = profile.name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  return <span className={`grid shrink-0 place-items-center rounded-full bg-ink font-semibold text-white ${className}`}>{initials}</span>
}

export const StatusButton = ({ onClick, label, children }) => (
  <button type="button" onClick={onClick} title={label} aria-label={label}
    className="group inline-flex items-center gap-1 rounded-[3px] outline-none focus-visible:ring-2 focus-visible:ring-brand/40">
    {children}<ChevronDown size={14} className="text-muted transition-colors group-hover:text-ink" />
  </button>
)

export const Field = ({ label, children }) => <label className="block text-sm font-medium text-ink">{label}{children}</label>

export function Logo({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <rect x="3" y="4" width="26" height="24" rx="3" stroke="currentColor" strokeWidth="2" />
      <path d="M3 14h26M10 4v24M16 4v24M22 4v24" stroke="currentColor" strokeWidth="1.5" opacity=".55" />
      {[10, 16, 22].map((x) => <circle key={x} cx={x} cy="9" r="2.4" fill="#60A5FA" />)}
      {[[10, 19], [10, 23], [16, 19], [22, 19], [22, 23]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="2.4" fill="currentColor" />)}
    </svg>
  )
}

export const Spinner = ({ className = 'h-4 w-4' }) => <span className={`inline-block ${className} animate-spin rounded-full border-2 border-current border-t-transparent`} aria-hidden="true" />

export const Loading = () => (
  <div className="flex items-center gap-2 p-8 text-sm text-muted">
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-brand" />Memuat…
  </div>
)

export const Modal = ({ title, children, wide }) => (
  <div className="anim-fade fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4">
    <div role="dialog" aria-label={title} className={`anim-pop max-h-[90vh] w-full space-y-4 overflow-auto rounded-xl bg-white p-6 shadow-xl ${wide ? 'max-w-2xl' : 'max-w-lg'}`}>
      <h2 className="text-lg font-bold">{title}</h2>{children}
    </div>
  </div>
)

export const Confirm = ({ title, text, yes = 'Ya', onYes, onNo, danger: isDanger }) => (
  <Modal title={title}>
    <p className="text-sm text-muted">{text}</p>
    <div className="flex justify-end gap-2"><button className={btn} onClick={onNo}><X size={16} />Batal</button><button className={isDanger ? danger : primary} onClick={onYes}>{isDanger ? <Undo2 size={16} /> : <Check size={16} />}{yes}</button></div>
  </Modal>
)

const PAGE = 10
export function Table({ head, rows, empty = 'Belum ada data.', loading = false }) {
  const [page, setPage] = useState(0)
  const pages = Math.max(1, Math.ceil(rows.length / PAGE))
  useEffect(() => { if (page >= pages) setPage(pages - 1) }, [pages])
  const shown = rows.slice(page * PAGE, page * PAGE + PAGE)
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-muted">
            <tr>{head.map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading && [0, 1, 2, 3, 4].map((i) => (
              <tr key={`s${i}`}>{head.map((h) => <td key={h} className="px-4 py-3"><div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" /></td>)}</tr>
            ))}
            {!loading && shown.map(([key, cells, onClick]) => (
              <tr key={key} onClick={onClick} className={`transition-colors hover:bg-slate-50/70 ${onClick ? 'cursor-pointer' : ''}`}>
                {cells.map((c, i) => <td key={i} className="px-4 py-3 align-middle">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !rows.length && <p className="px-4 py-12 text-center text-sm text-muted">{empty}</p>}
      </div>
      {rows.length > PAGE && (
        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-sm text-muted">
          <span>{page * PAGE + 1}–{Math.min(rows.length, page * PAGE + PAGE)} dari {rows.length}</span>
          <div className="flex gap-2">
            <button className={btn} disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft size={16} />Sebelumnya</button>
            <button className={btn} disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Berikutnya<ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  )
}
