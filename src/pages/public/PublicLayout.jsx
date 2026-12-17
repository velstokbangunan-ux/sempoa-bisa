import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, Trophy, User, X } from 'lucide-react'

export const NAV = [['/', 'Beranda'], ['/tentang', 'Tentang Kami'], ['/program', 'Program'], ['/kegiatan', 'Kegiatan'], ['/galeri', 'Galeri'], ['/faq', 'FAQ']]
export const NAVY = 'text-[#0B2F7A]'

export function Wordmark({ light, big }) {
  return (
    
      <svg className="absolute -right-5 -top-1 h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="#FFB81C" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 12 3 6M12 10l5-4M13 16l7 1" /></svg>
   
  )
}

export default function PublicLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="min-h-screen bg-white text-[#0B2F7A]">
      <header className="sticky top-0 z-30 border-b border-[#e3eefb] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/" aria-label="Sempoa Bisa, beranda"><Wordmark /></Link>
          <nav className="hidden items-center gap-8 lg:flex">
            {NAV.map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `border-b-2 py-1 text-sm font-semibold transition-colors ${isActive ? 'border-[#1573E6]' : 'border-transparent text-[#0B2F7A]/80 hover:text-[#1573E6]'}`}>{label}</NavLink>
            ))}
          </nav>
          <Link to="/masuk" className="hidden h-11 items-center gap-2 rounded-full bg-[#0B2F80] px-6 text-sm font-bold text-white transition-colors hover:bg-[#0A3FA8] lg:inline-flex"><User size={16} />Masuk</Link>
          <button className="lg:hidden" aria-label={open ? 'Tutup menu' : 'Buka menu'} onClick={() => setOpen(!open)}>{open ? <X size={26} /> : <Menu size={26} />}</button>
        </div>
        {open && (
          <nav className="border-t border-[#e3eefb] bg-white px-6 pb-5 pt-2 lg:hidden">
            {NAV.map(([to, label]) => <NavLink key={to} to={to} end className={({ isActive }) => `block py-3 text-base font-semibold ${isActive ? 'text-[#1573E6]' : ''}`}>{label}</NavLink>)}
            <Link to="/masuk" className="mt-2 inline-flex h-11 items-center gap-2 rounded-full bg-[#0B2F80] px-6 text-sm font-bold text-white"><User size={16} />Masuk</Link>
          </nav>
        )}
      </header>

      <div key={pathname} className="anim-page"><Outlet /></div>

      <div className="relative z-10 mx-auto mt-12 max-w-6xl px-4">
        <div className="flex flex-col items-center gap-5 rounded-[2rem] bg-[#0B2F80] px-7 py-5 text-center text-white md:flex-row md:justify-between md:text-left">
          <div className="flex items-center gap-4"><Trophy size={36} className="shrink-0 text-[#FFB81C]" strokeWidth={1.6} /><p className="font-heading text-base font-bold md:text-lg">Bersama Sempoa Bisa, Wujudkan Generasi Cerdas dan Berprestasi!</p></div>
        </div>
      </div>
      <footer className="-mt-10 bg-[#0B2F80] pb-8 pt-20 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <div><Wordmark light /><p className="mt-4 max-w-xs text-sm leading-6 text-white/75">Mendampingi anak mengembangkan kecerdasan, logika berpikir, dan rasa percaya diri melalui metode sempoa.</p></div>
          <div><p className="mb-3 text-sm font-bold">Halaman</p><ul className="space-y-2 text-sm text-white/75">{NAV.map(([to, label]) => <li key={to}><Link className="hover:text-white" to={to}>{label}</Link></li>)}</ul></div>
          <div><p className="mb-3 text-sm font-bold">Akses</p><ul className="space-y-2 text-sm text-white/75"><li><Link className="hover:text-white" to="/masuk">Masuk Pengelola</Link></li></ul></div>
        </div>
        <p className="mx-auto mt-10 max-w-6xl border-t border-white/15 px-6 pt-5 text-xs text-white/60">© {new Date().getFullYear()} Sempoa Bisa. Seluruh hak dilindungi.</p>
      </footer>
    </div>
  )
}
