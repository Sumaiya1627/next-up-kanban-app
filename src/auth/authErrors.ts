export function getAuthErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : 'Something went wrong.'

  if (/invalid login credentials/i.test(message)) {
    return 'Email or password is incorrect.'
  }
  if (/email not confirmed/i.test(message)) {
    return 'Please verify your email address before logging in.'
  }
  if (/already registered|user already registered/i.test(message)) {
    return 'An account with this email already exists.'
  }
  if (/password.*weak|weak password/i.test(message)) {
    return 'Choose a stronger password with at least 6 characters.'
  }
  if (/rate limit|too many requests/i.test(message)) {
    return 'Too many attempts. Please wait and try again.'
  }
  if (/invalid.*email/i.test(message)) {
    return 'Enter a valid email address.'
  }
  if (/recovery|expired|invalid.*link/i.test(message)) {
    return 'This password reset link is invalid or has expired.'
  }

  return 'Something went wrong. Please try again.'
}
