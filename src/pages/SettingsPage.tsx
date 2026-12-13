import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'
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
      setError(requestError instanceof Error ? requestError.message : 'Could not update password')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-enter max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Settings</h1><p className="mt-2 text-sm text-slate-500">Manage account security preferences.</p>
      <section className="mt-6 rounded-2xl border border-slate-100 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
        <form onSubmit={submit} className="mt-5 max-w-md space-y-4">
          {error && <div role="alert" className="rounded-xl border border-[#F5B69E] bg-[#F5B69E]/15 px-4 py-3 text-sm text-slate-700">{error}</div>}
          <label className="block"><span className="mb-2 block text-sm font-medium text-slate-700">New password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-[#8DB9F0]" /></label>
          <label className="block"><span className="mb-2 block text-sm font-medium text-slate-700">Confirm password</span><input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-[#8DB9F0]" /></label>
          <button type="submit" disabled={saving} className="rounded-xl bg-[#8DB9F0] px-4 py-2.5 text-sm font-semibold text-slate-900 disabled:opacity-60">{saving ? 'Updating...' : 'Update password'}</button>
        </form>
      </section>
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  )
}
