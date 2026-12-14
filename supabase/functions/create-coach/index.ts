import { createClient } from 'npm:@supabase/supabase-js@2.45.0'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const token = req.headers.get('Authorization')?.replace('Bearer ', '') ?? ''
  const { data: { user } } = await admin.auth.getUser(token)
  const { data: me } = await admin.from('profiles').select('role, active').eq('id', user?.id ?? '00000000-0000-0000-0000-000000000000').maybeSingle()
  if (!me?.active || !['owner', 'admin'].includes(me.role)) return reply({ error: 'Tidak berwenang' }, 403)

  const { name, username, password, role = 'coach' } = await req.json()
  if (!['coach', 'owner'].includes(role)) return reply({ error: 'Peran tidak valid' }, 400)
  if (role === 'owner' && me.role !== 'admin') return reply({ error: 'Hanya Admin yang dapat menambah Owner' }, 403)
  if (!name || !/^[a-z0-9_]{3,}$/.test(username) || !password || password.length < 8) return reply({ error: 'Data tidak valid' }, 400)

  const { data, error } = await admin.auth.admin.createUser({ email: `${username}@sempoa.local`, password, email_confirm: true })
  if (error) return reply({ error: error.message }, 400)
  const saved = await admin.from('profiles').insert({ id: data.user.id, name, username, role })
  if (saved.error) {
    await admin.auth.admin.deleteUser(data.user.id)
    return reply({ error: saved.error.message }, 400)
  }
  return reply({ ok: true })
})
