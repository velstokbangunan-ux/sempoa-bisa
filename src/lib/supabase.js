import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY)
export const toEmail = (username) => `${username.trim().toLowerCase()}@sempoa.local`
