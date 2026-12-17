import { useMemo } from 'react'

const OPERASI = ['+', '−', '×', '÷', '=']

// ornamen angka dan simbol hitung di latar halaman. Satu simbol per sel kisi (posisi diacak di dalam sel) agar tersebar merata.
export default function AngkaLatar() {
  const items = useMemo(() => {
    let seed = 11 // tetap, sehingga posisi tidak berubah setiap render
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const cols = 8, rows = 7
    return Array.from({ length: cols * rows }, (_, i) => ({
      s: rnd() > 0.28 ? String(Math.floor(rnd() * 10)) : OPERASI[Math.floor(rnd() * OPERASI.length)],
      x: (((i % cols) + 0.1 + rnd() * 0.7) / cols) * 100,
      y: ((Math.floor(i / cols) + 0.1 + rnd() * 0.7) / rows) * 100,
      size: 20 + rnd() * 36,
      r: Math.round(rnd() * 50 - 25), dr: Math.round(rnd() * 24 - 12),
      dx: Math.round(rnd() * 50 - 25), dy: Math.round(rnd() * 60 - 30),
      o: (0.08 + rnd() * 0.08).toFixed(2),
      dur: 11 + rnd() * 9, del: -rnd() * 20,
    }))
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none overflow-hidden">
      {items.map((it, i) => (
        <span key={i} className="angka absolute font-heading font-extrabold text-[#1573E6]"
          style={{ left: `${it.x}%`, top: `${it.y}%`, fontSize: `clamp(16px, ${(it.size / 14).toFixed(2)}vw, ${it.size}px)`, '--r': `${it.r}deg`, '--dr': `${it.dr}deg`, '--dx': `${it.dx}px`, '--dy': `${it.dy}px`, '--o': it.o, '--dur': `${it.dur}s`, '--del': `${it.del}s` }}>
          {it.s}
        </span>
      ))}
    </div>
  )
}
