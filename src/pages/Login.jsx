import { useMemo, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { supabase, toEmail } from '../lib/supabase'

const NAVY = 'text-[#04276C]'
const field = 'h-12 w-full rounded-2xl border border-[#dbe6fb] bg-[#f0f4fd] px-4 text-[15px] lg:h-14 lg:px-5 leading-none text-[#04276C] outline-none transition placeholder:text-[#8a9bc7] focus:border-[#2d5fd0] focus:ring-2 focus:ring-[#2d5fd0]/20'

const UserIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 lg:h-6 lg:w-6" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7.5" r="4.5" /><path d="M3 21c0-4.4 4-7 9-7s9 2.6 9 7v1H3z" /></svg>
)
const LockIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 lg:h-6 lg:w-6" fill="currentColor" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.5A1.5 1.5 0 0 1 20 11.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20.5v-9A1.5 1.5 0 0 1 5.5 10zm2.2 0h5.6V7a2.8 2.8 0 0 0-5.6 0z" /><circle cx="12" cy="16" r="1.8" fill="#fff" /></svg>
)

function Dots({ cols, rows, className, fill }) {
  return (
    <svg className={className} width={cols * 16} height={rows * 16} aria-hidden="true">
      {Array.from({ length: cols * rows }, (_, i) => <circle key={i} cx={(i % cols) * 16 + 4} cy={Math.floor(i / cols) * 16 + 4} r="2.6" fill={fill} />)}
    </svg>
  )
}

const SYMBOLS = ['+', '−', '×', '÷', '=', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

// pola simbol operasi dan angka yang melayang pelan di latar panel kiri
function MathPattern() {
  const items = useMemo(() => {
    let seed = 7 // posisi tetap, tidak berubah setiap render
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const cols = 10, rows = 7
    return Array.from({ length: cols * rows }, (_, i) => ({
      s: SYMBOLS[Math.floor(rnd() * SYMBOLS.length)],
      x: (((i % cols) + 0.1 + rnd() * 0.6) / cols) * 100,
      y: ((Math.floor(i / cols) + 0.1 + rnd() * 0.6) / rows) * 100,
      size: 16 + rnd() * 24,
      rot: Math.round(rnd() * 40 - 20),
      op: 0.07 + rnd() * 0.08,
      dur: 6 + rnd() * 6,
      delay: rnd() * -8,
    }))
  }, [])

  return (
    <div className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden" aria-hidden="true">
      {items.map((it, i) => (
        <span key={i} className="anim-float absolute font-heading font-bold text-white"
          style={{ left: `${it.x}%`, top: `${it.y}%`, fontSize: `clamp(14px, ${(it.size / 14).toFixed(2)}vw, ${it.size}px)`, opacity: it.op, '--r': `${it.rot}deg`, animationDuration: `${it.dur}s`, animationDelay: `${it.delay}s` }}>
          {it.s}
        </span>
      ))}
    </div>
  )
}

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
    <div className="relative min-h-screen overflow-x-hidden bg-[#012768] lg:grid lg:h-dvh lg:min-h-0 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:overflow-hidden">
      <MathPattern />
      <section className="relative hidden min-h-0 flex-col overflow-hidden px-8 pb-0 pt-8 text-white lg:flex lg:h-full xl:px-14 xl:pt-9">
        <img src="/logo.webp" alt="Sempoa Bisa" className="anim-rise relative z-10 h-5 w-auto self-start xl:h-9"/>
        
        <div className="relative z-10 mt-8 max-w-[38rem] xl:mt-9">
          <h1 className="font-heading text-[clamp(1.75rem,2.5vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-0.02em]">
            <span className="anim-rise block" style={{ '--d': '0.15s' }}>Sistem Informasi</span>
            <span className="anim-rise block" style={{ '--d': '0.3s' }}>Pendidikan Sempoa</span>
          </h1>
          <p className="anim-rise mt-4 max-w-[30rem] text-[15px] leading-6 text-white/82 xl:text-base" style={{ '--d': '0.5s' }}>
            Bersama Sempoa, Asah Kecerdasan, Raih Masa Depan. Sempoa Bisa, Anak Indonesia Luar Biasa!
          </p>
        </div>

        <div className="relative z-10 mt-6 flex min-h-0 flex-1 items-end justify-center">
          <img
            src="/login-kids.webp"
            alt="gambar maskot"
            decoding="async"
            className="anim-rise relative z-10 h-full max-h-[68vh] w-full max-w-[52rem] object-contain object-bottom drop-shadow-[0_18px_30px_rgba(0,0,0,0.18)] xl:max-h-[70vh]"
            style={{ '--d': '0.7s' }}
          />
        </div>
      </section>

      <section className="relative flex min-h-screen items-center px-4 py-6 sm:px-6 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:py-5 lg:pl-7 lg:pr-8 xl:pr-10">
        <div className="anim-rise relative mx-auto flex w-full max-w-[26rem] sm:max-w-[30rem] items-center justify-center overflow-hidden rounded-[2rem] bg-white px-5 py-8 lg:py-10 shadow-[0_24px_60px_-24px_rgba(1,39,104,0.3)] sm:px-9 lg:min-h-[90vh] lg:max-w-[28rem] lg:rounded-[2.5rem] lg:px-10 xl:max-w-[30rem]">
          <div className="pointer-events-none absolute -top-14 right-10 h-28 w-28 lg:-top-20 lg:right-14 lg:h-40 lg:w-40 rounded-full bg-[#b6ccf6]" />
          <div className="pointer-events-none absolute -right-12 -top-14 h-32 w-32 lg:-right-16 lg:-top-20 lg:h-44 lg:w-44 rounded-full bg-[#6c9bf2]" />
          <div className="pointer-events-none absolute -bottom-28 left-10 hidden h-40 w-[16rem] rounded-full bg-[#b6ccf6] lg:block" />
          <div className="pointer-events-none absolute -bottom-24 -right-10 hidden h-44 w-[20rem] rounded-full bg-[#4986f1] lg:block" />
          <Dots cols={5} rows={2} fill="#ffffff" className="pointer-events-none absolute bottom-8 right-8 hidden opacity-80 lg:block" />

          <form onSubmit={submit} className={`relative z-10 mx-auto w-full max-w-[27rem] ${shake ? 'anim-shake' : ''}`}>
            <img src="/logo.webp" alt="Sempoa Bisa" className="mb-4 h-20 w-auto lg:hidden" />

            <div className="anim-rise relative inline-block pr-7" style={{ '--d': '0.15s' }}>
              <h2 className={`font-heading text-3xl font-extrabold leading-none tracking-[-0.02em] sm:text-4xl ${NAVY}`}>Masuk</h2>
            </div>
            <p className="mt-2 max-w-[24rem] text-sm leading-6 text-[#6f84b8] sm:text-base lg:text-lg" style={{ '--d': '0.22s' }}>Masuk untuk melanjutkan aktivitas Anda.</p>

            <div className="anim-rise mt-6 space-y-4 lg:mt-8 lg:space-y-5" style={{ '--d': '0.3s' }}>
              <div>
                <label htmlFor="u" className={`flex items-center gap-2.5 text-sm font-bold lg:text-base ${NAVY}`}>
                  <span className="shrink-0 text-[#04276C]"><UserIcon /></span>
                  <span>Username</span>
                </label>
                <input
                  id="u"
                  className={`${field} mt-2 lg:mt-3`}
                  placeholder="Isi username Anda…"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>

              <div>
                <label htmlFor="p" className={`flex items-center gap-2.5 text-sm font-bold lg:text-base ${NAVY}`}>
                  <span className="shrink-0 text-[#04276C]"><LockIcon /></span>
                  <span>Password</span>
                </label>
                <div className="relative mt-2 lg:mt-3">
                  <input
                    id="p"
                    className={`${field} pr-14`}
                    type={show ? 'text' : 'password'}
                    placeholder="Masukkan password…"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#04276C] transition-colors hover:text-[#2d5fd0]"
                  >
                    {show ? <Eye size={22} /> : <EyeOff size={22} />}
                  </button>
                </div>
              </div>
            </div>

            {(error || notice) && <p role="alert" className="mt-5 text-sm font-medium leading-6 text-danger">{error || notice}</p>}

            <button disabled={busy} style={{ '--d': '0.4s' }} className="anim-rise mt-6 flex h-12 lg:mt-8 lg:h-[3.75rem] w-full items-center justify-center gap-2 rounded-lg bg-[#012a70] text-base font-bold text-white lg:text-lg shadow-[0_4px_0_0_#001a4a] transition hover:bg-[#033a94] active:translate-y-0.5 active:shadow-[0_2px_0_0_#001a4a] disabled:cursor-wait disabled:translate-y-0 disabled:bg-[#5b73a8] disabled:shadow-[0_4px_0_0_#3f5688]">
              {busy ? <><span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />Memproses…</> : 'Masuk'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
