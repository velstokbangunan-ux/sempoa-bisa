import { supabase } from './supabase'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const BUCKET = 'site'

export function checkPhoto(file) {
  if (!TYPES.includes(file.type)) return 'Format foto harus JPG, PNG, atau WebP.'
  if (file.size > 10 * 1024 * 1024) return 'Ukuran foto maksimal 10 MB.'
  return ''
}

// foto diperkecil (sisi terpanjang 1600 px) sebelum diunggah agar halaman publik ringan
async function shrink(file, max = 1600) {
  const bmp = await createImageBitmap(file)
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((res) => c.toBlob(res, 'image/webp', 0.85))
}

export async function uploadPhoto(file, folder) {
  const blob = (await shrink(file).catch(() => null)) ?? file
  const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg'
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type })
  if (error) throw error
  return { url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl, path }
}

export const removePhoto = (path) => (path ? supabase.storage.from(BUCKET).remove([path]) : Promise.resolve())
