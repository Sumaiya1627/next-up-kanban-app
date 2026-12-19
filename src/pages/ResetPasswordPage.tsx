import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getAuthErrorMessage } from '../auth/authErrors'
import { PasswordField } from '../components/auth/AuthFields'
import { AuthLayout } from '../components/auth/AuthLayout'

export default function ResetPasswordPage() {
  const { updatePassword } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError('')
    const nextErrors: Record<string, string> = {}
    if (password.length < 6) nextErrors.password = 'Password must be at least 6 characters.'
    if (confirmPassword !== password) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    try {
      await updatePassword(password)
      navigate('/login', { replace: true })
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className="w-full max-w-md">
        <h2 className="text-3xl font-medium tracking-tight text-[#F5D5E0]">Choose a new password</h2>
        <p className="mt-2 text-sm text-[#F5D5E0]/70">Use at least 6 characters for your new password.</p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div role="alert" className="rounded-lg border border-[#7B337E] bg-[#420D4B] px-4 py-3 text-sm text-[#F5D5E0]">
              {formError}
            </div>
          )}
          <PasswordField
            id="reset-password"
            label="New password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />
          <PasswordField
            id="reset-confirm"
            label="Confirm new password"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            error={errors.confirmPassword}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#6667AB] px-4 py-3 text-sm font-semibold text-[#210635] transition hover:bg-[#F5D5E0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Updating password...' : 'Update password'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm">
          <Link to="/login" className="font-semibold text-[#F5D5E0] hover:text-[#6667AB]">
            Back to sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
