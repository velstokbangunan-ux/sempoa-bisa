import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import Reveal from './Reveal'
import { Brain, Calculator, ChevronRight, Trophy, TrendingUp } from 'lucide-react'

const BARIS = [['Bersama', 'Sempoa,'], ['Asah', 'Kecerdasan'], ['Raih', 'Masa', 'Depan', 'Gemilang.']]
const OFFSET = [0, 2, 4]
const FITUR = [[Brain, 'Melatih Konsentrasi'], [Calculator, 'Meningkatkan Daya Hitung'], [Trophy, 'Membangun Percaya Diri'], [TrendingUp, 'Menyiapkan Masa Depan']]
const Judul = ({ children }) => <><span className="mb-3 block h-1 w-10 rounded bg-[#1573E6]" /><h2 className="font-heading text-xl font-bold text-[#0B2F7A] lg:text-2xl">{children}</h2></>
const Tombol = ({ to, children, solid }) => (
  <Link to={to} className={`group mt-6 inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-bold transition-colors ${solid ? 'bg-[#1573E6] text-white hover:bg-[#0F62C9]' : 'border-2 border-[#1573E6] text-[#1573E6] hover:bg-[#e6f2ff]'}`}>{children}<ChevronRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" /></Link>
)

export default function Beranda() {
  const [fotos, setFotos] = useState(null)
  const jalan = fotos?.length ? Array.from({ length: Math.max(8, fotos.length) }, (_, i) => fotos[i % fotos.length]) : []
  useEffect(() => {
    (async () => {
      // foto kegiatan yang diunggah Owner; bila belum ada, memakai foto galeri
      const a = await supabase.from('activities').select('title, photo_url').not('photo_url', 'is', null).order('activity_date', { ascending: false, nullsFirst: false }).order('id', { ascending: false }).limit(10)
      let list = (a.data ?? []).map((x) => ({ src: x.photo_url, alt: x.title, caption: x.title }))
      if (!list.length) {
        const g = await supabase.from('gallery').select('photo_url, caption').order('id', { ascending: false }).limit(10)
        list = (g.data ?? []).map((x) => ({ src: x.photo_url, alt: x.caption || 'Dokumentasi kegiatan', caption: x.caption }))
      }
      setFotos(list)
    })()
  }, [])
  return (
    <main>
       <section className="relative overflow-hidden bg-gradient-to-b from-[#65c8fe] to-[#74cdfe] lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:flex-col lg:bg-none lg:bg-[#74cdfe]">
    <img
      src="/img/hero-banner.webp"
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-[right_bottom] lg:block anim-drift origin-bottom-right"
    />

    <div className="relative mx-auto w-full max-w-7xl px-6 pb-4 pt-10 lg:flex lg:flex-1 lg:items-center lg:pb-16 lg:pt-10">
      <div className="max-w-lg lg:max-w-xl">
        <h1
          aria-label="Bersama Sempoa, Asah Kecerdasan Raih Masa Depan Gemilang."
          className="font-heading text-3xl font-extrabold leading-[1.15] text-[#0B2F7A] sm:text-4xl lg:text-[2.6rem]"
        >
          {BARIS.map((baris, b) => (
            <span key={b} aria-hidden="true" className="block">
              {baris.map((k, i) => (
                <span
                  key={k}
                  className="anim-rise mr-[0.25em] inline-block"
                  style={{ '--d': `${0.1 + (OFFSET[b] + i) * 0.08}s` }}
                >
                  {k}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p
          className="anim-rise mt-5 max-w-md text-base leading-7 text-[#0B2F7A]/85"
          style={{ '--d': '0.9s' }}
        >
          Sempoa Bisa hadir untuk mendampingi setiap anak mengembangkan potensi, berpikir logis, dan percaya diri melalui metode sempoa yang menyenangkan.
        </p>

        <div className="anim-rise" style={{ '--d': '1.1s' }}>
          <Tombol to="/tentang" solid>Kenali Lebih Lanjut</Tombol>
        </div>
      </div>
    </div>

    <img
      src="/img/hero-kids.webp"
      alt="Dua anak membawa sempoa"
      className="relative block w-full lg:hidden"
      style={{
        WebkitMaskImage: 'linear-gradient(to bottom, transparent, #000 14%)',
        maskImage: 'linear-gradient(to bottom, transparent, #000 14%)',
      }}
    />
  </section>

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-6 py-12 lg:grid-cols-[1fr_1.3fr_1.2fr]">
        <Reveal><img src="/img/tentang.webp" alt="Siswi berlatih sempoa di kelas" className="w-full -rotate-2 rounded-2xl border-4 border-[#dbeeff] shadow-lg transition-transform duration-500 hover:rotate-0 hover:scale-[1.02]" /></Reveal>
        <Reveal delay={120}><Judul>Tentang Sempoa Bisa</Judul>
          <p className="mt-4 leading-7 text-[#0B2F7A]/85">Sempoa Bisa adalah lembaga pendidikan yang berfokus pada pengembangan kemampuan matematika dan berpikir logis melalui metode sempoa. Dengan pendekatan yang menyenangkan, kami percaya setiap anak dapat mencapai potensi terbaiknya.</p>
          <Tombol to="/tentang">Selengkapnya</Tombol></Reveal>
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-4 lg:grid-cols-2">
          {FITUR.map(([Icon, label], i) => (
            <Reveal as="li" key={label} delay={i * 100} className="group text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#e6f2ff] text-[#1573E6] transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-105 group-hover:bg-[#d4e9ff]"><Icon size={30} strokeWidth={1.6} /></span><span className="mt-2 block text-[13px] font-bold leading-5">{label}</span></Reveal>
          ))}
        </ul>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-6 lg:grid-cols-[1fr_2.2fr]">
        <Reveal><Judul>Kegiatan Kami</Judul><p className="mt-3 leading-7 text-[#0B2F7A]/85">Berbagai kegiatan seru dan edukatif untuk mendukung proses belajar anak di Sempoa Bisa.</p><Tombol to="/galeri">Lihat Galeri</Tombol></Reveal>
        <div className="min-w-0">
          {fotos === null ? <div className="h-44" /> : !fotos.length ? (
            <p className="rounded-xl border border-[#e3eefb] px-4 py-10 text-center text-sm text-[#0B2F7A]/70">Belum ada kegiatan yang dipublikasikan.</p>
          ) : (
            <div className="marquee overflow-hidden" style={{ WebkitMaskImage: 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)', maskImage: 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)' }}>
              <div className="marquee-track">
                {[...jalan, ...jalan].map((f, i) => (
                  <figure key={i} className="shrink-0 pr-4" aria-hidden={i >= jalan.length}>
                    <img src={f.src} alt={i < jalan.length ? f.alt : ''} className="block aspect-[3/2] w-56 rounded-xl object-cover shadow-md sm:w-64" />
                    {f.caption && <figcaption className="mt-2 w-56 truncate text-sm font-semibold sm:w-64">{f.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
