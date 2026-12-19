import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'
import { supabase } from '../lib/supabase'
import { Toast } from '../components/Toast'

export default function ProfilePage() {
  const { user, profile, profileError } = useAuth()
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setName(profile?.full_name || user?.user_metadata?.full_name || '')
  }, [profile, user])

  async function save(event: FormEvent) {
    event.preventDefault()
    setError('')
    if (!user) return
    if (name.trim().length < 2 || name.trim().length > 100) {
      setError('Enter a name between 2 and 100 characters.')
      return
    }
    setSaving(true)
    try {
      const { error } = await supabase.from('profiles').update({ full_name: name.trim() }).eq('id', user.id)
      if (error) throw error
      const { error: metadataError } = await supabase.auth.updateUser({ data: { full_name: name.trim() } })
      if (metadataError) throw metadataError
      setToast('Profile updated')
    } catch {
      setError('Could not update your profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="page-enter max-w-3xl">
      <h1 className="text-3xl font-medium tracking-tight text-[#F5D5E0]">Profile</h1>
      <p className="mt-2 text-sm text-[#F5D5E0]/70">Manage your personal account details.</p>
      <section className="mt-6 rounded-2xl border border-[#F5D5E0]/10 bg-[#420D4B]/95 p-5 sm:p-6">
        {(profileError || error) && <div role="alert" className="mb-5 rounded-xl border border-[#7B337E] bg-[#7B337E]/40 px-4 py-3 text-sm text-[#F5D5E0]">{error || profileError}</div>}
        <div className="flex items-center gap-4">
          {profile?.avatar_url ? <img src={String(profile.avatar_url)} alt="" className="h-16 w-16 rounded-2xl object-cover" /> : <div className="grid h-16 w-16 place-items-center rounded-2xl bg-[#F5D5E0] text-xl font-bold text-[#420D4B]">{initials || 'U'}</div>}
          <div><p className="font-semibold text-[#F5D5E0]">{name || 'Your name'}</p><p className="mt-1 text-sm text-[#F5D5E0]/70">{user?.email}</p></div>
        </div>
        <form onSubmit={save} className="mt-7 max-w-md space-y-5">
          <label className="block"><span className="mb-2 block text-sm font-medium text-[#F5D5E0]">Full name</span><input maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border border-[#F5D5E0]/15 bg-[#210635] px-3.5 py-3 text-sm text-[#F5D5E0] outline-none focus:border-[#6667AB]" /></label>
          <label className="block"><span className="mb-2 block text-sm font-medium text-[#F5D5E0]">Email address</span><input value={user?.email ?? ''} readOnly className="w-full rounded-xl border border-[#F5D5E0]/15 bg-[#420D4B] px-3.5 py-3 text-sm text-[#F5D5E0]/70" /></label>
          <button type="submit" disabled={saving} className="rounded-xl bg-[#6667AB] px-4 py-2.5 text-sm font-semibold text-[#210635] disabled:opacity-60">{saving ? 'Saving...' : 'Save changes'}</button>
        </form>
      </section>
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  )
}
