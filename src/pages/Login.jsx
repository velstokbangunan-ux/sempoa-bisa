
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Lock, User } from 'lucide-react'
import { supabase, toEmail } from '../lib/supabase'
import { Wordmark } from './public/PublicLayout'

const field = 'h-12 w-full rounded-xl border border-[#dbe6fb] bg-white pl-12 pr-4 text-[15px] text-[#04276C] outline-none transition placeholder:text-[#8a9bc7] focus:border-[#1587F0] focus:ring-2 focus:ring-[#1587F0]/20 lg:h-14'
const ikon = 'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6f84b8] transition-colors group-focus-within:text-[#1587F0]'
const SPARKLE = [['36%', '9%', 16, 0], ['47%', '24%', 11, 0.9], ['29%', '33%', 10, 1.7], ['53%', '6%', 12, 2.3], ['41%', '37%', 9, 0.5], ['20%', '7%', 10, 1.2]]

export default function Login({ notice }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [shake, setShake] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email: toEmail(username), password })
    if (error) {
      setError(error.message === 'Invalid login credentials' ? 'Username atau password salah.' : error.message)
      setShake(true); setTimeout(() => setShake(false), 450)
    }
    setBusy(false)
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0B5FCB] lg:h-dvh lg:overflow-hidden">
      <div className="absolute inset-0 hidden lg:block" style={{ background: 'linear-gradient(90deg, #22a2fb, #014aa2, #0053b7, #015dc4, #0151a6)' }} />
      <img src="/img/login-bg.webp" alt="" aria-hidden="true" className="anim-drift pointer-events-none absolute inset-x-0 bottom-0 hidden h-[78%] w-full origin-bottom-left object-cover object-[left_bottom] lg:block" style={{ WebkitMaskImage: 'linear-gradient(to bottom, transparent, #000 22%)', maskImage: 'linear-gradient(to bottom, transparent, #000 22%)' }} />
      {SPARKLE.map(([x, y, s, d]) => (
        <svg key={x + y} className="anim-twinkle pointer-events-none absolute hidden text-white lg:block" style={{ left: x, top: y, width: s * 1.6, height: s * 1.6, '--d': d + 's' }} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0 14.5 9.5 24 12 14.5 14.5 12 24 9.5 14.5 0 12 9.5 9.5Z" /></svg>
      ))}

     
      <div className="relative h-64 sm:h-80 lg:hidden">
        <img src="/img/login-kids-m.webp" alt="Dua anak membawa sempoa" decoding="async" className="h-full w-full object-cover object-[left_top]" style={{ WebkitMaskImage: 'linear-gradient(to bottom, #000 62%, transparent)', maskImage: 'linear-gradient(to bottom, #000 62%, transparent)' }} />
        <img src="/logo.webp" alt="Sempoa Bisa" className="anim-rise absolute left-4 top-4 h-14 w-auto sm:h-16" />
      </div>

      <div className="relative z-10 -mt-14 px-4 pb-10 sm:-mt-20 lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:w-[46%] lg:overflow-y-auto lg:px-0 lg:pb-0">
        <div className="flex min-h-full items-center justify-center lg:p-8 xl:p-12">
          <div className="anim-rise relative w-full max-w-[26rem] rounded-[2rem] bg-white px-5 py-8 shadow-[0_24px_60px_-20px_rgba(1,30,90,0.45)] sm:max-w-[30rem] sm:px-9 lg:max-w-[28rem] lg:px-10 lg:py-10 xl:max-w-[30rem]" style={{ '--d': '0.2s' }}>
            <form onSubmit={submit} className={shake ? 'anim-shake' : ''}>
              <h2 className="anim-rise font-heading text-2xl font-bold leading-tight text-[#0B2F7A] lg:text-[1.9rem]" style={{ '--d': '0.3s' }}>Selamat Datang<br />Kembali</h2>
              <p className="anim-rise mt-2 text-sm leading-6 text-[#3d5a99] lg:text-base" style={{ '--d': '0.36s' }}>Masuk untuk melanjutkan aktivitas dan pembelajaranmu</p>

              <div className="anim-rise mt-6 space-y-4" style={{ '--d': '0.44s' }}>
                <div className="group relative">
                  <label htmlFor="u" className="sr-only">Username</label>
                  <User size={20} className={ikon} />
                  <input id="u" className={field} placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
                </div>
                <div className="group relative">
                  <label htmlFor="p" className="sr-only">Password</label>
                  <Lock size={20} className={ikon} />
                  <input id="p" className={`${field} pr-12`} type={show ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
                  <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6f84b8] transition-colors hover:text-[#1587F0]">{show ? <Eye size={20} /> : <EyeOff size={20} />}</button>
                </div>
              </div>

              {(error || notice) && <p role="alert" className="mt-4 text-sm font-medium leading-6 text-danger">{error || notice}</p>}

              <button disabled={busy} style={{ '--d': '0.52s' }} className="anim-rise mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1587F0] text-base font-bold text-white shadow-[0_6px_16px_-6px_rgba(21,135,240,0.7)] transition hover:-translate-y-0.5 hover:bg-[#0F78DB] active:translate-y-0 disabled:cursor-wait disabled:translate-y-0 disabled:bg-[#7fb6f2] disabled:shadow-none lg:h-14">
                {busy ? <><span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />Memproses…</> : 'Masuk'}
              </button>

              <div className="my-5 flex items-center gap-3 text-sm text-[#6f84b8]"><span className="h-px flex-1 bg-[#e3eefb]" />atau<span className="h-px flex-1 bg-[#e3eefb]" /></div>
              <p className="text-center text-sm">
                <Link to="/" className="group inline-flex items-center gap-1.5 font-semibold text-[#1587F0] transition-colors hover:text-[#0F78DB]">
                  Kembali ke Beranda
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
