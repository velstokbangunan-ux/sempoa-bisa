import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, ShieldCheck, Users, UserCog, CalendarDays, ClipboardCheck, GraduationCap, Wallet, Receipt, BookOpenCheck, Bell, Settings, LogOut, Menu, X, Newspaper, Images } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Avatar } from './ui'
import ProfileModal from './ProfileModal'

export const MENU = {
  admin: [['/', 'Dashboard'], ['/siswa', 'Data Siswa'], ['/coach', 'Data Coach'], ['/user', 'Data User'], ['/kelompok', 'Kelompok dan Jadwal'],
    ['/absensi', 'Absensi Kehadiran'], ['/level', 'Level dan Ujian'], ['/pembayaran', 'Pembayaran'], ['/laporan-bayar', 'Laporan Pembayaran'],
    ['/laporan-belajar', 'Laporan Belajar'], ['/notifikasi', 'Notifikasi Sertifikat'], ['/kelola-kegiatan', 'Kegiatan'], ['/kelola-galeri', 'Galeri'], ['/pengaturan', 'Pengaturan']],
  owner: [['/', 'Dashboard'], ['/siswa', 'Data Siswa'], ['/coach', 'Data Coach'], ['/kelompok', 'Kelompok dan Jadwal'],
    ['/laporan-bayar', 'Laporan Pembayaran'], ['/laporan-belajar', 'Laporan Belajar'], ['/notifikasi', 'Notifikasi Sertifikat'], ['/kelola-kegiatan', 'Kegiatan'], ['/kelola-galeri', 'Galeri'], ['/pengaturan', 'Pengaturan']],
  coach: [['/', 'Dashboard'], ['/siswa', 'Data Siswa'], ['/kelompok', 'Kelompok dan Jadwal'],
    ['/absensi', 'Absensi Kehadiran'], ['/level', 'Level dan Ujian'], ['/pembayaran', 'Pembayaran']],
}
const ICON = { '/': LayoutDashboard, '/siswa': Users, '/coach': UserCog, '/user': ShieldCheck, '/kelola-kegiatan': Newspaper, '/kelola-galeri': Images, '/kelompok': CalendarDays, '/absensi': ClipboardCheck, '/level': GraduationCap,
  '/pembayaran': Wallet, '/laporan-bayar': Receipt, '/laporan-belajar': BookOpenCheck, '/notifikasi': Bell, '/pengaturan': Settings }

export default function Layout({ profile, onProfile, children }) {
  const [open, setOpen] = useState(false)
  const [fade, setFade] = useState(0)
  const [showProfile, setShowProfile] = useState(false)
  const [unread, setUnread] = useState(0)
  const { pathname } = useLocation()
  const HeaderIcon = ICON[pathname]
  const title = MENU[profile.role].find(([p]) => p === pathname)?.[1] ?? ''

  useEffect(() => {
    if (profile.role === 'coach') return
    supabase.from('notifications').select('*', { count: 'exact', head: true }).eq('status', 'Baru').then(({ count }) => setUnread(count ?? 0))
  }, [pathname])

  return (
    <div className="min-h-screen md:pl-64">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-ink transition-transform duration-200 md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="min-h-0 flex-1 overflow-y-auto" onScroll={(e) => setFade(Math.min(e.currentTarget.scrollTop / 64, 1))}>
        <div className="flex h-20 items-center justify-between px-5 text-white" style={{ opacity: 1 - fade }}>
          <span className="flex items-center gap-2.5">
            <img src="/logo.webp" alt="Sempoa Bisa" className="h-14 w-auto" />
            <span className="font-heading text-base font-bold leading-tight">Sempoa Bisa</span>
          </span>
          <button className="md:hidden" aria-label="Tutup menu" onClick={() => setOpen(false)}><X size={20} /></button>
        </div>
        <nav className="space-y-0.5 px-3 pb-3 pt-1">
          {MENU[profile.role].map(([to, label]) => {
            const Icon = ICON[to]
            return (
              <NavLink key={to} to={to} end onClick={() => setOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
                <Icon size={18} strokeWidth={1.75} />
                <span className="flex-1">{label}</span>
                {to === '/notifikasi' && unread > 0 && <span className="rounded-[3px] bg-brand px-1.5 text-xs font-semibold text-white">{unread}</span>}
              </NavLink>
            )
          })}
        </nav>
        </div>
        <button onClick={() => supabase.auth.signOut()} className="m-3 flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white">
          <LogOut size={18} strokeWidth={1.75} />Keluar
        </button>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-ink/40 md:hidden" onClick={() => setOpen(false)} />}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-white px-4 md:px-8">
        <div className="flex items-center gap-3">
          <button className="md:hidden" aria-label="Buka menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <h1 className="flex items-center gap-2.5 text-base font-semibold">{HeaderIcon && <HeaderIcon size={20} strokeWidth={1.75} className="text-muted" />}{title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowProfile(true)} aria-label="Buka profil" className="flex items-center gap-3 rounded-lg py-1 pl-2 pr-1 transition-colors hover:bg-slate-50">
            <p className="text-right text-sm leading-tight"><span className="block font-medium">{profile.name}</span><span className="block text-xs capitalize text-muted">{profile.role}</span></p>
            <Avatar profile={profile} />
          </button>
        </div>
      </header>
      {showProfile && <ProfileModal profile={profile} onProfile={onProfile} onClose={() => setShowProfile(false)} />}
      <main key={pathname} className="anim-page mx-auto w-full min-w-0 max-w-7xl px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  )
}
