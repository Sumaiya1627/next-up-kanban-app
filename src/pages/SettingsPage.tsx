import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'
import { getAuthErrorMessage } from '../auth/authErrors'
import { Toast } from '../components/Toast'

export default function SettingsPage() {
  const { updatePassword } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return }
    if (password !== confirm) { setError('Passwords do not match.'); return }
    setSaving(true)
    try {
      await updatePassword(password)
      setPassword('')
      setConfirm('')
      setToast('Password updated')
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-enter max-w-3xl">
      <h1 className="text-3xl font-medium tracking-tight text-[#F5D5E0]">Settings</h1><p className="mt-2 text-sm text-[#F5D5E0]/70">Manage account security preferences.</p>
      <section className="mt-6 rounded-2xl border border-[#F5D5E0]/10 bg-[#420D4B]/95 p-5 sm:p-6">
        <h2 className="text-lg font-medium text-[#F5D5E0]">Change password</h2>
        <form onSubmit={submit} className="mt-5 max-w-md space-y-4">
          {error && <div role="alert" className="rounded-xl border border-[#7B337E] bg-[#7B337E]/40 px-4 py-3 text-sm text-[#F5D5E0]">{error}</div>}
          <label className="block"><span className="mb-2 block text-sm font-medium text-[#F5D5E0]">New password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-[#F5D5E0]/15 bg-[#210635] px-3.5 py-3 text-sm text-[#F5D5E0] outline-none focus:border-[#6667AB]" /></label>
          <label className="block"><span className="mb-2 block text-sm font-medium text-[#F5D5E0]">Confirm password</span><input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} className="w-full rounded-xl border border-[#F5D5E0]/15 bg-[#210635] px-3.5 py-3 text-sm text-[#F5D5E0] outline-none focus:border-[#6667AB]" /></label>
          <button type="submit" disabled={saving} className="rounded-xl bg-[#6667AB] px-4 py-2.5 text-sm font-semibold text-[#210635] disabled:opacity-60">{saving ? 'Updating...' : 'Update password'}</button>
        </form>
      </section>
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  )
}
