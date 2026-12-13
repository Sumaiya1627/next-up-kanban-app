import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'
import { supabase } from '../lib/supabase'
import { Toast } from '../components/Toast'

export default function ProfilePage() {
  const { user, profile } = useAuth()
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    setName(profile?.full_name || user?.user_metadata?.full_name || '')
  }, [profile, user])

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!user || name.trim().length < 2) return
    setSaving(true)
    try {
      const { error } = await supabase.from('profiles').update({ full_name: name.trim() }).eq('id', user.id)
      if (error) throw error
      const { error: metadataError } = await supabase.auth.updateUser({ data: { full_name: name.trim() } })
      if (metadataError) throw metadataError
      setToast('Profile updated')
    } catch (requestError) {
      setToast(requestError instanceof Error ? requestError.message : 'Could not update profile')
    } finally {
      setSaving(false)
    }
  }

  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="page-enter max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Profile</h1>
      <p className="mt-2 text-sm text-slate-500">Manage your personal account details.</p>
      <section className="mt-6 rounded-2xl border border-slate-100 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-4">
          {profile?.avatar_url ? <img src={String(profile.avatar_url)} alt="" className="h-16 w-16 rounded-2xl object-cover" /> : <div className="grid h-16 w-16 place-items-center rounded-2xl bg-[#F5B69E] text-xl font-bold text-slate-900">{initials || 'U'}</div>}
          <div><p className="font-semibold text-slate-900">{name || 'Your name'}</p><p className="mt-1 text-sm text-slate-500">{user?.email}</p></div>
        </div>
        <form onSubmit={save} className="mt-7 max-w-md space-y-5">
          <label className="block"><span className="mb-2 block text-sm font-medium text-slate-700">Full name</span><input value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-[#8DB9F0] focus:ring-4 focus:ring-[#8DB9F0]/15" /></label>
          <label className="block"><span className="mb-2 block text-sm font-medium text-slate-700">Email address</span><input value={user?.email ?? ''} readOnly className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-500" /></label>
          <button type="submit" disabled={saving} className="rounded-xl bg-[#8DB9F0] px-4 py-2.5 text-sm font-semibold text-slate-900 disabled:opacity-60">{saving ? 'Saving...' : 'Save changes'}</button>
        </form>
      </section>
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  )
}
