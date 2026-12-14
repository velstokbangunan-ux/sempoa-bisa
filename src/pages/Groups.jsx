import { useEffect, useState } from 'react'
import { ArrowLeftRight, CalendarPlus, Plus, Save, UserMinus, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { LevelBadge, Table, Modal, Field, Badge, LTONE, LBAR, input, btn, primary, LEVEL } from '../components/ui'

export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
export const fmtSchedule = (s) => s.map((x) => `${x.hari} ${x.jam}`).join(' dan ')
const todayName = HARI[(new Date().getDay() + 6) % 7]
const end = (j) => { const [h, m] = j.split(':').map(Number), t = h * 60 + m + 90; return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` }
const age = (d) => Math.floor((Date.now() - new Date(d)) / 31557600000)
const LEGEND = [['Junior', 'bg-ok'], ['Foundation', 'bg-danger'], ['Intermediate', 'bg-brand'], ['Advance', 'bg-warn']]

function Meet({ label, v, set }) {
  return (
    <Field label={label}>
      <div className="grid grid-cols-[1fr_7rem] gap-2">
        <select className={`${input} min-w-0`} value={v.hari} onChange={(e) => set({ ...v, hari: e.target.value })}>{HARI.map((h) => <option key={h}>{h}</option>)}</select>
        <input className={input} type="time" value={v.jam} onChange={(e) => set({ ...v, jam: e.target.value })} required />
      </div>
    </Field>
  )
}

export default function Groups({ profile }) {
  const owner = profile.role === 'owner'
  const [groups, setGroups] = useState([])
  const [modal, setModal] = useState(null) // 'new' | id kelompok
  const [error, setError] = useState('')

  async function load() {
    let q = supabase.from('groups').select('*, profiles!coach_id(name)').order('name')
    if (profile.role === 'coach') q = q.eq('coach_id', profile.id)
    const { data, error } = await q
    if (error) setError(error.message); else setGroups(data)
  }
  useEffect(() => { load() }, [])

  const times = [...new Set(groups.flatMap((g) => g.schedule.map((x) => x.jam)))].sort()
  const detail = groups.find((g) => g.id === modal)

  return (
    <div className="space-y-6">
      {!owner && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-muted">Pilih kelompok untuk melihat rincian, mengubah jadwal, dan mengelola anggota.</span>
          <button className={primary} onClick={() => setModal('new')}><CalendarPlus size={16} />Buat Kelompok</button>
        </div>
      )}
      {error && <p className="font-semibold text-danger">{error}</p>}
      <div className="rounded-xl border border-line bg-white p-4">
        <div className="overflow-x-auto">
          <div className="grid min-w-[900px] grid-cols-[6rem_repeat(7,minmax(0,1fr))] overflow-hidden rounded-lg border border-line text-sm">
            <div className="bg-slate-50 p-3" />
            {HARI.map((h) => (
              <div key={h} className={`p-3 text-center font-semibold ${h === todayName ? 'bg-brand/10 text-brand' : 'bg-slate-50'}`}>{h}{h === todayName && <><br />hari ini</>}</div>
            ))}
            {times.map((j) => (
              <div key={j} className="contents">
                <div className="border-t border-line bg-slate-50 p-3 text-center font-semibold">{j}<br /><span className="text-xs font-medium text-muted">s.d. {end(j)}</span></div>
                {HARI.map((h) => (
                  <div key={h} className="space-y-1 border-l border-t border-line p-1.5">
                    {groups.filter((g) => g.schedule.some((x) => x.hari === h && x.jam === j)).map((g) => (
                      <button key={g.id} onClick={() => setModal(g.id)} className={`block w-full rounded-md border border-l-[3px] border-line bg-white px-3 py-2 text-left font-semibold transition hover:bg-slate-50 ${LBAR[g.level]}`}>
                        {g.name}{owner && <span className="block text-xs font-medium">{g.profiles?.name}</span>}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        {!times.length && <p className="p-3 text-muted">Belum ada kelompok.</p>}
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
          Jam ditetapkan oleh masing-masing Coach, dengan durasi 1,5 jam per pertemuan. {owner ? 'Menampilkan kelompok seluruh Coach.' : 'Menampilkan kelompok yang Anda kelola.'}
          {LEGEND.map(([l, c]) => <span key={l} className="inline-flex items-center gap-1.5"><i className={`h-3.5 w-1 rounded-sm ${c}`} />{l}</span>)}
        </p>
      </div>
      {modal === 'new' && <NewGroup profile={profile} onClose={() => setModal(null)} onSaved={() => { setModal(null); load() }} />}
      {detail && <Detail key={detail.id} g={detail} owner={owner} canHandover={profile.role !== 'coach'} onChanged={load} onClose={() => setModal(null)} />}
    </div>
  )
}

function NewGroup({ profile, onClose, onSaved }) {
  const [name, setName] = useState('')
  const [level, setLevel] = useState('J1')
  const [m1, setM1] = useState({ hari: 'Senin', jam: '15:30' })
  const [m2, setM2] = useState({ hari: 'Kamis', jam: '15:30' })
  const [waiting, setWaiting] = useState([])
  const [picked, setPicked] = useState([])
  const [error, setError] = useState('')
  useEffect(() => { supabase.from('students').select('id, name, level, coach_id').eq('status', 'Aktif').is('group_id', null).order('name').then(({ data }) => setWaiting(data ?? [])) }, [])
  const [coaches, setCoaches] = useState([])
  const [coachId, setCoachId] = useState('')
  useEffect(() => { if (profile.role === 'admin') supabase.from('profiles').select('id, name').eq('role', 'coach').eq('active', true).order('name').then(({ data }) => { setCoaches(data ?? []); setCoachId(data?.[0]?.id ?? '') }) }, [])
  const options = waiting.filter((s) => s.level === level && (profile.role !== 'admin' || s.coach_id === coachId))

  async function save(e) {
    e.preventDefault()
    if (m1.hari === m2.hari) return setError('Kedua pertemuan harus berada pada hari yang berbeda.')
    const { data, error } = await supabase.from('groups').insert({ name: name.trim(), level, coach_id: profile.role === 'admin' ? coachId : profile.id, schedule: [m1, m2] }).select('id').single()
    if (error) return setError(error.message)
    const ids = picked.filter((id) => options.some((s) => s.id === id))
    if (ids.length) {
      const r = await supabase.from('students').update({ group_id: data.id }).in('id', ids)
      if (r.error) return setError('Kelompok berhasil dibuat, tetapi anggota gagal ditambahkan: ' + r.error.message)
    }
    onSaved()
  }

  return (
    <Modal title="Buat Kelompok">
      <form onSubmit={save} className="space-y-3">
        <Field label="Nama Kelompok"><input className={input} value={name} onChange={(e) => setName(e.target.value)} required /></Field>
        {profile.role === 'admin' && <Field label="Coach"><select className={input} value={coachId} onChange={(e) => { setCoachId(e.target.value); setPicked([]) }} required>{coaches.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}
        <Field label="Level">
          <select className={input} value={level} onChange={(e) => { setLevel(e.target.value); setPicked([]) }}>{Object.entries(LEVEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </Field>
        <Meet label="Pertemuan 1" v={m1} set={setM1} />
        <Meet label="Pertemuan 2" v={m2} set={setM2} />
        <p className="text-sm text-muted">Durasi tiap pertemuan 1,5 jam. Jadwal yang bentrok dengan kelompok lain milik Coach yang sama akan ditolak.</p>
        <p className="text-sm font-semibold">Anggota (siswa yang menunggu kelompok pada level yang sama)</p>
        {options.map((s) => (
          <label key={s.id} className="flex items-center gap-2"><input type="checkbox" checked={picked.includes(s.id)}
            onChange={(e) => setPicked(e.target.checked ? [...picked, s.id] : picked.filter((x) => x !== s.id))} />{s.name}</label>
        ))}
        {!options.length && <p className="text-sm text-muted">Tidak ada siswa yang menunggu kelompok pada level ini.</p>}
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <div className="flex justify-end gap-2"><button type="button" className={btn} onClick={onClose}><X size={16} />Batal</button><button className={primary}><Save size={16} />Simpan</button></div>
      </form>
    </Modal>
  )
}

function Detail({ g, owner, canHandover, onChanged, onClose }) {
  const init = [0, 1].map((i) => g.schedule[i] ?? { hari: i ? 'Kamis' : 'Senin', jam: '15:30' })
  const [name, setName] = useState(g.name)
  const [m1, setM1] = useState(init[0])
  const [m2, setM2] = useState(init[1])
  const [members, setMembers] = useState([])
  const [options, setOptions] = useState([])
  const [pick, setPick] = useState('')
  const [coaches, setCoaches] = useState([])
  const [to, setTo] = useState('')
  const [msg, setMsg] = useState({ text: '', bad: false })
  const say = (text, bad = true) => setMsg({ text, bad })

  async function loadMembers() {
    const m = await supabase.from('students').select('id, name, birth_date').eq('group_id', g.id).order('name')
    setMembers(m.data ?? [])
    if (!owner) {
      const o = await supabase.from('students').select('id, name, group_id, groups!group_id(name)').eq('status', 'Aktif').eq('level', g.level).or(`group_id.is.null,group_id.neq.${g.id}`).order('name')
      setOptions(o.data ?? []); setPick(o.data?.[0]?.id ?? '')
    }
  }
  useEffect(() => {
    loadMembers()
    if (canHandover) supabase.from('profiles').select('id, name').eq('role', 'coach').eq('active', true).neq('id', g.coach_id).then(({ data }) => { setCoaches(data ?? []); setTo(data?.[0]?.id ?? '') })
  }, [])

  async function saveSchedule() {
    if (!name.trim()) return say('Nama kelompok wajib diisi.')
    if (m1.hari === m2.hari) return say('Kedua pertemuan harus berada pada hari yang berbeda.')
    const { error } = await supabase.from('groups').update({ name: name.trim(), schedule: [m1, m2] }).eq('id', g.id)
    if (error) say(error.message); else { say('Kelompok telah diperbarui.', false); onChanged() }
  }
  async function move(id, group_id, ok) {
    const { error } = await supabase.from('students').update({ group_id }).eq('id', id)
    if (error) say(error.message); else { say(ok, false); loadMembers(); onChanged() }
  }
  async function handover() {
    const { error } = await supabase.from('groups').update({ coach_id: to }).eq('id', g.id)
    if (error) say(error.message); else { onChanged(); onClose() }
  }

  return (
    <Modal title={g.name} wide>
      <div className="flex items-center gap-2"><LevelBadge level={g.level} /></div>
      <p className="text-sm text-muted">Coach: {g.profiles?.name}<br />{fmtSchedule(g.schedule)} (1,5 jam)</p>
      {!owner && (
        <div className="space-y-3">
          <Field label="Nama Kelompok"><input className={input} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <div className="grid gap-3 sm:grid-cols-2"><Meet label="Pertemuan 1" v={m1} set={setM1} /><Meet label="Pertemuan 2" v={m2} set={setM2} /></div>
          <button className={btn} onClick={saveSchedule}><Save size={16} />Simpan Nama dan Jadwal</button>
        </div>
      )}
      <h3 className="pt-2 font-bold">Anggota ({members.length})</h3>
      <Table head={owner ? ['Nama', 'Usia'] : ['Nama', 'Usia', 'Aksi']}
        rows={members.map((s) => [s.id, [s.name, `${age(s.birth_date)} th`, ...(owner ? [] : [<button className={btn} onClick={() => move(s.id, null, `${s.name} dikeluarkan dari kelompok dan berstatus menunggu kelompok.`)}><UserMinus size={16} />Keluarkan</button>])]])} />
      {!owner && (options.length ? (
        <div className="flex gap-2">
          <select className={input} value={pick} onChange={(e) => setPick(e.target.value)}>
            {options.map((s) => <option key={s.id} value={s.id}>{s.name}{s.groups ? ` (dari ${s.groups.name})` : ' (menunggu kelompok)'}</option>)}
          </select>
          <button className={primary} onClick={() => move(pick, g.id, 'Siswa telah ditambahkan ke kelompok.')}><Plus size={16} />Tambah</button>
        </div>
      ) : <p className="text-sm text-muted">Tidak ada siswa pada level ini yang dapat ditambahkan.</p>)}
      {canHandover && !!coaches.length && (
        <div className="flex gap-2 border-t border-line pt-3">
          <select className={input} value={to} onChange={(e) => setTo(e.target.value)}>{coaches.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <button className={btn} onClick={handover}><ArrowLeftRight size={16} />Serah-terima</button>
        </div>
      )}
      {msg.text && <p className={`text-sm font-semibold ${msg.bad ? 'text-danger' : 'text-brand'}`}>{msg.text}</p>}
      <div className="flex justify-end"><button className={primary} onClick={onClose}><X size={16} />Tutup</button></div>
    </Modal>
  )
}
