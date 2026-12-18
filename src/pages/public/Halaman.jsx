import { Brain, Calculator, ChevronRight, Trophy, TrendingUp, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import Reveal from './Reveal'

function Kepala({ judul, deskripsi }) {
  return (
    <section className="bg-gradient-to-b from-[#eaf6ff] to-white">
      <div className="mx-auto max-w-6xl px-6 pb-8 pt-10">
        <span className="mb-3 block h-1 w-10 rounded bg-[#1573E6]" />
        <h1 className="font-heading text-2xl font-extrabold text-[#0B2F7A] sm:text-3xl">{judul}</h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-[#0B2F7A]/80">{deskripsi}</p>
      </div>
    </section>
  )
}
const Isi = ({ children }) => <div className="mx-auto max-w-6xl px-6 py-10">{children}</div>

export function Tentang() {
  const nilai = [[Brain, 'Melatih Konsentrasi'], [Calculator, 'Meningkatkan Daya Hitung'], [Trophy, 'Membangun Percaya Diri'], [TrendingUp, 'Menyiapkan Masa Depan']]
  const cara = ['Belajar bertahap melalui lima level, dari Junior 1 hingga Advance.', 'Dua pertemuan setiap minggu, masing-masing berdurasi 1,5 jam.', 'Kenaikan level ditentukan melalui ujian dengan nilai minimal 7.', 'Sertifikat diberikan kepada siswa yang lulus ujian.']
  return (<main><Kepala judul="Tentang Sempoa Bisa" deskripsi="Lembaga pendidikan yang berfokus pada pengembangan kemampuan matematika dan berpikir logis melalui metode sempoa." />
    <Isi><div className="grid gap-10 lg:grid-cols-2">
      <div><h2 className="font-heading text-xl font-bold text-[#0B2F7A]">Pendekatan Kami</h2><p className="mt-3 leading-7 text-[#0B2F7A]/85">Dengan pendekatan yang menyenangkan, kami percaya setiap anak dapat mencapai potensi terbaiknya. Setiap anak didampingi Coach dalam kelompok belajar yang disesuaikan dengan levelnya.</p>
        <ul className="mt-5 space-y-3">{cara.map((c) => <li key={c} className="flex gap-3 leading-7 text-[#0B2F7A]/85"><ChevronRight className="mt-1 shrink-0 text-[#1573E6]" size={18} />{c}</li>)}</ul></div>
      <ul className="grid grid-cols-2 gap-5">{nilai.map(([Icon, l], i) => <Reveal as="li" key={l} delay={i * 100} className="rounded-2xl bg-[#e6f2ff] p-6 text-center hover:-translate-y-1 hover:bg-[#d4e9ff]"><Icon className="mx-auto text-[#1573E6]" size={36} strokeWidth={1.6} /><span className="mt-3 block font-bold">{l}</span></Reveal>)}</ul>
    </div></Isi></main>)
}

export function Program() {
  const level = [['Junior 1', 'border-l-ok', 'Tahap awal pengenalan sempoa dan konsep bilangan.'], ['Junior 2', 'border-l-ok', 'Penguatan dasar dan kelancaran menggunakan sempoa.'], ['Foundation', 'border-l-danger', 'Pembentukan fondasi kemampuan berhitung.'], ['Intermediate', 'border-l-brand', 'Pengembangan kecepatan dan ketepatan berhitung.'], ['Advance', 'border-l-warn', 'Tahap lanjutan menuju penyelesaian program.']]
  return (<main><Kepala judul="Program Belajar" deskripsi="Lima level yang ditempuh secara bertahap. Penempatan level awal menyesuaikan usia dan kemampuan anak." />
    <Isi><ol className="grid gap-4 md:grid-cols-2">{level.map(([n, bar, d], i) => <Reveal as="li" key={n} delay={i * 80} className={`rounded-xl border border-l-4 border-[#e3eefb] bg-white p-5 shadow-sm hover:shadow-md ${bar}`}><p className="text-sm font-semibold text-[#1573E6]">Level {i + 1}</p><h2 className="font-heading text-lg font-bold">{n}</h2><p className="mt-1 leading-7 text-[#0B2F7A]/80">{d}</p></Reveal>)}</ol>
      <p className="mt-6 text-[#0B2F7A]/80">Pertemuan dilaksanakan dua kali setiap minggu dengan durasi 1,5 jam. Siswa yang lulus ujian pada level Advance dinyatakan tamat.</p></Isi></main>)
}

function useRows(table, order) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { order(supabase.from(table).select('*')).then(({ data, error }) => (error ? setError(error.message) : setRows(data))) }, [])
  return [rows, error]
}
const tglIndo = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '')

function Lightbox({ onClose, fit, children }) {
  useEffect(() => { const f = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f) }, [])
  return (
    <div className="anim-fade fixed inset-0 z-50 grid place-items-center bg-[#0B2F7A]/70 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" className={`anim-pop relative max-h-[92vh] overflow-auto rounded-2xl bg-white shadow-2xl ${fit ? 'w-fit max-w-[92vw]' : 'w-full max-w-3xl'}`} onClick={(e) => e.stopPropagation()}>
        <button className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-[#0B2F7A] shadow" aria-label="Tutup" onClick={onClose}><X size={18} /></button>
        {children}
      </div>
    </div>
  )
}
const Kosong = ({ children }) => <p className="rounded-xl border border-[#e3eefb] px-4 py-12 text-center text-[#0B2F7A]/70">{children}</p>

export function Kegiatan() {
  const [rows, error] = useRows('activities', (q) => q.order('activity_date', { ascending: false, nullsFirst: false }).order('id', { ascending: false }))
  const [open, setOpen] = useState(null)
  return (<main><Kepala judul="Kegiatan Kami" deskripsi="Berbagai kegiatan seru dan edukatif untuk mendukung proses belajar anak." />
    <Isi>
      {error && <Kosong>Data kegiatan belum dapat dimuat.</Kosong>}
      {rows && !rows.length && <Kosong>Belum ada kegiatan yang dipublikasikan.</Kosong>}
      <div className="flex flex-wrap gap-4">
        {rows?.map((a, i) => (
          <Reveal key={a.id} delay={(i % 4) * 80} className="w-[calc(50%-0.5rem)] sm:w-64"><button onClick={() => setOpen(a)} className="group block h-full w-full overflow-hidden rounded-2xl border border-[#e3eefb] bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
            {a.photo_url ? <img src={a.photo_url} alt={a.title} loading="lazy" className="block aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="aspect-[3/2] w-full bg-[#e6f2ff]" />}
            <div className="p-4"><h2 className="font-heading text-base font-bold">{a.title}</h2>{a.activity_date && <p className="mt-1 text-xs text-[#0B2F7A]/70">{tglIndo(a.activity_date)}</p>}<p className="mt-2 text-xs font-semibold text-[#1573E6]">Lihat deskripsi</p></div>
          </button></Reveal>
        ))}
      </div>
      {open && (
        <Lightbox onClose={() => setOpen(null)}>
          {open.photo_url && <img src={open.photo_url} alt={open.title} className="block max-h-[50vh] w-full object-cover" />}
          <div className="p-6"><h2 className="font-heading text-xl font-bold">{open.title}</h2>{open.activity_date && <p className="mt-1 text-sm text-[#0B2F7A]/70">{tglIndo(open.activity_date)}</p>}<p className="mt-4 whitespace-pre-line leading-7 text-[#0B2F7A]/90">{open.description}</p></div>
        </Lightbox>
      )}
    </Isi></main>)
}

export function Galeri() {
  const [rows, error] = useRows('gallery', (q) => q.order('id', { ascending: false }))
  const [open, setOpen] = useState(null)
  return (<main><Kepala judul="Galeri" deskripsi="Dokumentasi kegiatan belajar di Sempoa Bisa." />
    <Isi>
      {error && <Kosong>Galeri belum dapat dimuat.</Kosong>}
      {rows && !rows.length && <Kosong>Belum ada foto di galeri.</Kosong>}
      <div className="flex flex-wrap gap-4">
        {rows?.map((g, i) => <Reveal key={g.id} delay={(i % 4) * 80} className="w-[calc(50%-0.5rem)] sm:w-64"><button onClick={() => setOpen(g)} className="block w-full overflow-hidden rounded-xl shadow-md"><img src={g.photo_url} alt={g.caption || 'Dokumentasi kegiatan'} loading="lazy" className="block aspect-[3/2] w-full object-cover transition-transform duration-300 hover:scale-105" /></button></Reveal>)}
      </div>
      {open && <Lightbox fit onClose={() => setOpen(null)}><img src={open.photo_url} alt={open.caption || 'Dokumentasi kegiatan'} className="block max-h-[80vh] max-w-full object-contain" />{open.caption && <p className="px-5 py-3 text-center text-sm">{open.caption}</p>}</Lightbox>}
    </Isi></main>)
}

export function Faq() {
  const tanya = [
    ['Usia berapa anak dapat mendaftar?', 'Pendaftaran dimulai dari usia 3 tahun. Anak di bawah 3 tahun dapat diajukan dan memerlukan persetujuan pengelola.'],
    ['Berapa kali pertemuan dalam seminggu?', 'Dua kali pertemuan setiap minggu, masing-masing berdurasi 1,5 jam.'],
    ['Bagaimana kenaikan level ditentukan?', 'Kenaikan level melalui ujian. Siswa dengan nilai 7 atau lebih naik ke level berikutnya, sedangkan nilai di bawah 7 mengulang ujian pada level yang sama.'],
    ['Bagaimana sistem pembayaran?', 'Biaya dibayarkan setiap bulan dengan jatuh tempo tanggal 20, secara tunai atau transfer. Besaran biaya dapat ditanyakan langsung kepada kami.'],
  ]
  return (<main><Kepala judul="Pertanyaan yang Sering Diajukan" deskripsi="Informasi singkat seputar pendaftaran dan kegiatan belajar." />
    <Isi><div className="max-w-3xl space-y-3">{tanya.map(([q, a]) => <details key={q} className="group rounded-xl border border-[#e3eefb] bg-white px-5 py-4 shadow-sm"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-base font-bold">{q}<ChevronRight className="shrink-0 text-[#1573E6] transition-transform group-open:rotate-90" size={20} /></summary><p className="mt-3 leading-7 text-[#0B2F7A]/85">{a}</p></details>)}</div></Isi></main>)
}
