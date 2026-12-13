import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getAuthErrorMessage } from '../auth/authErrors'
import { AuthField } from '../components/auth/AuthFields'
import { AuthLayout } from '../components/auth/AuthLayout'

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    setLoading(true)
    try {
      await resetPassword(email.trim())
      setSuccess('If an account exists for this email, a password reset link has been sent.')
    } catch (error) {
      setError(getAuthErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className="w-full max-w-md">
        <h2 className="text-3xl font-semibold tracking-tight">Reset your password</h2>
        <p className="mt-2 text-sm text-slate-500">Enter your email and we&apos;ll send you a reset link.</p>

        <form className="mt-8 space-y-5" onSubmit={submit} noValidate>
          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {success}
            </div>
          )}
          <AuthField
            id="forgot-email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#8DB9F0] px-4 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:brightness-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Sending link...' : 'Send reset link'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm">
          <Link to="/login" className="font-semibold text-slate-800 hover:text-slate-950">
            Back to sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
