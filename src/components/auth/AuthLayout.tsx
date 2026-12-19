import type { ReactNode } from 'react'
import logoImage from '../../assets/logo.jpg'
import loginImage from '../../assets/login.jpg'

export function AuthLayout({ children, variant = 'auth' }: {
  children: ReactNode
  variant?: 'auth' | 'login' | 'signup'
}) {
  const isLogin = variant === 'login'
  const isSignup = variant === 'signup'
  const hasAuthBranding = isLogin || isSignup

  return (
    <main className="min-h-screen bg-[#210635] text-[#F5D5E0]">
      <div className={`grid min-h-screen ${hasAuthBranding ? 'lg:grid-cols-[52%_48%]' : 'lg:grid-cols-[1.08fr_0.92fr]'}`}>
        <section className={`relative hidden overflow-hidden bg-[#420D4B] lg:block ${hasAuthBranding ? 'min-h-screen' : ''}`}>
          {hasAuthBranding ? (
            <>
              <img src={loginImage} alt="" className="absolute inset-0 h-full w-full object-cover scale-[1.04] blur-[4px]" />
              <div className="absolute inset-0 bg-[#210635]/45" />
              <div className="relative z-10 flex h-full flex-col justify-center px-12 py-14">
                <div className="max-w-xl">
                  <h1 className="script-accent text-5xl leading-tight tracking-tight text-[#F5D5E0]">
                    Move work forward, one task at a time.
                  </h1>
                  <p className="mt-5 max-w-md text-lg leading-8 text-[#F5D5E0]/80">
                    A focused workspace for planning, prioritizing, and completing your team&apos;s best work.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col justify-between px-12 py-10">
              <div className="flex items-center gap-3 text-[#F5D5E0]">
                <img src={logoImage} alt="NextUp" className="h-10 w-10 rounded-xl object-cover" />
                <span className="text-xl font-semibold">NextUp</span>
              </div>
              <div className="max-w-xl">
                <div className="mb-6 h-px w-16 bg-[#F5D5E0]" />
                <h1 className="script-accent text-5xl leading-tight tracking-tight text-[#F5D5E0]">
                  Move work forward, one task at a time.
                </h1>
              </div>
              <p className="text-sm text-[#F5D5E0]/60">&copy; {new Date().getFullYear()} NextUp</p>
            </div>
          )}
        </section>
        <section className="flex items-center justify-center px-5 py-10 sm:px-10">
          <div className="w-full max-w-md">
            {hasAuthBranding && (
              <div className="mb-8 lg:hidden">
                <div className="mb-6 flex items-center gap-3">
                  <img src={logoImage} alt="NextUp" className="h-9 w-9 rounded-lg object-cover" />
                  <span className="text-lg font-semibold text-[#F5D5E0]">NextUp</span>
                </div>
                <div className="relative mb-6 h-36 overflow-hidden rounded-2xl border border-[#F5D5E0]/10">
                  <img src={loginImage} alt="" className="absolute inset-0 h-full w-full scale-[1.04] object-cover blur-[3px]" />
                  <div className="absolute inset-0 bg-[#210635]/45" />
                  <p className="script-accent absolute bottom-4 left-4 right-4 z-10 text-2xl leading-tight text-[#F5D5E0]">
                    Move work forward, one task at a time.
                  </p>
                </div>
              </div>
            )}
            {children}
          </div>
        </section>
      </div>
    </main>
  )
}
