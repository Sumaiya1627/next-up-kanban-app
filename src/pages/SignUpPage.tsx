import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getAuthErrorMessage } from '../auth/authErrors'
import { AuthField, PasswordField } from '../components/auth/AuthFields'
import { AuthLayout } from '../components/auth/AuthLayout'

export default function SignUpPage() {
  const { signUp } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError('')
    setSuccess('')

    const nextErrors: Record<string, string> = {}
    if (fullName.trim().length < 2 || fullName.trim().length > 100) {
      nextErrors.fullName = 'Enter a name between 2 and 100 characters.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Enter a valid email address.'
    if (password.length < 6) nextErrors.password = 'Password must be at least 6 characters.'
    if (confirmPassword !== password) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    try {
      const result = await signUp(fullName.trim(), email.trim(), password)
      if (!result.confirmed) {
        setSuccess('Account created. Check your email to verify your address before signing in.')
      }
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout variant="signup">
      <>
        <p className="script-accent text-5xl leading-none text-[#F5D5E0]">Welcome</p>
        <h2 className="mt-5 text-3xl font-medium tracking-tight text-[#F5D5E0]">Create your NextUp account</h2>
        <p className="mt-2 text-sm text-[#F5D5E0]/70">Start organizing work in a calm, focused workspace.</p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div role="alert" className="rounded-lg border border-[#7B337E] bg-[#420D4B] px-4 py-3 text-sm text-[#F5D5E0]">
              {formError}
            </div>
          )}
          {success && (
            <div role="status" className="rounded-lg border border-[#F5D5E0]/20 bg-[#420D4B] px-4 py-3 text-sm text-[#F5D5E0]">
              {success}
            </div>
          )}
          <AuthField
            id="signup-name"
            label="Full name"
            maxLength={100}
            autoComplete="name"
            placeholder="Alex Morgan"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            error={errors.fullName}
          />
          <AuthField
            id="signup-email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          <PasswordField
            id="signup-password"
            label="Password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />
          <PasswordField
            id="signup-confirm"
            label="Confirm password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            error={errors.confirmPassword}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#6667AB] px-4 py-3 text-sm font-semibold text-[#210635] transition hover:bg-[#F5D5E0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[#F5D5E0]/70">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#F5D5E0] hover:text-[#6667AB]">
            Sign in
          </Link>
        </p>
      </>
    </AuthLayout>
  )
}
