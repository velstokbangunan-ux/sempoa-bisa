import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { Loading } from './components/ui'
import Login from './pages/Login'
import PublicLayout from './pages/public/PublicLayout'
import Beranda from './pages/public/Beranda'
import { Tentang, Program, Kegiatan, Galeri, Faq } from './pages/public/Halaman'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import Coaches from './pages/Coaches'
import Groups from './pages/Groups'
import Attendance from './pages/Attendance'
import LevelExam from './pages/LevelExam'
import Notifications from './pages/Notifications'
import Payments from './pages/Payments'
import { PaymentReport, LearningReport } from './pages/Reports'
import Settings from './pages/Settings'
import Users from './pages/Users'
import KelolaKegiatan from './pages/KelolaKegiatan'
import KelolaGaleri from './pages/KelolaGaleri'
import Layout, { MENU } from './components/Layout'

export default function App() {
  const [session, setSession] = useState(undefined)
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  useEffect(() => {
    setProfile(null)
    if (!userId) return
    setError('')
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle().then(({ data, error }) => {
      if (data?.active) return setProfile(data)
      setError(error ? 'Gagal memuat profil: ' + error.message : 'Akun tidak terdaftar atau telah dinonaktifkan.')
      supabase.auth.signOut()
    })
  }, [userId])

  if (session === undefined || (session && !profile)) return <Loading />
  if (!session) return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={error ? <Navigate to="/masuk" replace /> : <Beranda />} />
        <Route path="/tentang" element={<Tentang />} />
        <Route path="/program" element={<Program />} />
        <Route path="/kegiatan" element={<Kegiatan />} />
        <Route path="/galeri" element={<Galeri />} />
        <Route path="/faq" element={<Faq />} />
      </Route>
      <Route path="/masuk" element={<Login notice={error} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )

  return (
    <Layout profile={profile} onProfile={setProfile}>
      <Routes>
        <Route path="/" element={<Dashboard profile={profile} />} />
        {MENU[profile.role].slice(1).filter(([p]) => !['/siswa', '/coach', '/kelompok', '/absensi', '/level', '/notifikasi', '/pembayaran', '/laporan-bayar', '/laporan-belajar', '/pengaturan', '/user', '/kelola-kegiatan', '/kelola-galeri'].includes(p)).map(([path, label]) => (
          <Route key={path} path={path} element={<p>Halaman {label} dikerjakan di tahap berikutnya.</p>} />
        ))}
        <Route path="/siswa" element={<Students profile={profile} />} />
        {profile.role !== 'coach' && <Route path="/coach" element={<Coaches />} />}
        <Route path="/kelompok" element={<Groups profile={profile} />} />
        {profile.role !== 'owner' && <Route path="/absensi" element={<Attendance profile={profile} />} />}
        {profile.role !== 'owner' && <Route path="/level" element={<LevelExam profile={profile} />} />}
        {profile.role !== 'coach' && <Route path="/notifikasi" element={<Notifications />} />}
        {profile.role !== 'owner' && <Route path="/pembayaran" element={<Payments />} />}
        {profile.role !== 'coach' && <>
          <Route path="/laporan-bayar" element={<PaymentReport profile={profile} />} />
          <Route path="/laporan-belajar" element={<LearningReport />} />
          <Route path="/pengaturan" element={<Settings />} />
        </>}
        {profile.role !== 'coach' && <Route path="/kelola-kegiatan" element={<KelolaKegiatan />} />}
        {profile.role !== 'coach' && <Route path="/kelola-galeri" element={<KelolaGaleri />} />}
        {profile.role === 'admin' && <Route path="/user" element={<Users profile={profile} />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
