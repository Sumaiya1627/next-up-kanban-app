import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getAuthErrorMessage } from '../auth/authErrors'
import { AuthField, PasswordField } from '../components/auth/AuthFields'
import { AuthLayout } from '../components/auth/AuthLayout'

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError('')

    const nextErrors: Record<string, string> = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Password is required.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    try {
      await signIn(email.trim(), password, remember)
      const destination = (location.state as { from?: string } | null)?.from || '/dashboard'
      navigate(destination, { replace: true })
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout variant="login">
      <>
        <h2 className="text-3xl font-medium tracking-tight text-[#F5D5E0]">Welcome back</h2>
        <p className="mt-2 text-sm text-[#F5D5E0]/70">Sign in to continue to your workspace.</p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div role="alert" className="rounded-lg border border-[#7B337E] bg-[#420D4B] px-4 py-3 text-sm text-[#F5D5E0]">
              {formError}
            </div>
          )}
          <AuthField
            id="login-email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          <PasswordField
            id="login-password"
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-[#F5D5E0]/70">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
                className="h-4 w-4 rounded border-[#F5D5E0]/30 text-[#6667AB] focus:ring-[#6667AB]"
              />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-sm font-medium text-[#F5D5E0] hover:text-[#6667AB]">
              Forgot password?
            </Link>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#6667AB] px-4 py-3 text-sm font-semibold text-[#210635] transition hover:bg-[#F5D5E0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[#F5D5E0]/70">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-semibold text-[#F5D5E0] hover:text-[#6667AB]">
            Create account
          </Link>
        </p>
      </>
    </AuthLayout>
  )
}
