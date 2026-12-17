// Daftar bagian pada halaman tunggal. Urutannya sama dengan urutan tampil dari atas ke bawah.
export const NAV = [['beranda', 'Beranda'], ['tentang', 'Tentang Kami'], ['program', 'Program'], ['kegiatan', 'Kegiatan'], ['galeri', 'Galeri'], ['faq', 'FAQ']]

const kurangGerak = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Menggulung halaman ke bagian ber-id tertentu (jarak header diatur lewat scroll-mt-20 pada tiap bagian).
export function scrollToId(id) {
  const behavior = kurangGerak() ? 'auto' : 'smooth'
  if (id === 'beranda') return window.scrollTo({ top: 0, behavior })
  document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
}

// Klik tautan menu: gulung ke bagian, perbarui alamat (#id) tanpa memuat ulang.
export function klikBagian(e, id, sesudah) {
  e.preventDefault()
  sesudah?.()
  scrollToId(id)
  window.history.replaceState(null, '', id === 'beranda' ? '/' : `/#${id}`)
}
