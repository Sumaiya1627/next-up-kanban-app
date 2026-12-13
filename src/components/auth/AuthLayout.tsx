import type { ReactNode } from 'react'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="grid min-h-screen lg:grid-cols-[1.08fr_0.92fr]">
        <section className="hidden overflow-hidden bg-slate-950 px-12 py-10 lg:flex lg:flex-col lg:justify-between">
          <div className="flex items-center gap-3 text-white">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#8DB9F0] text-lg font-bold text-slate-900">T</div>
            <span className="text-xl font-semibold">TaskFlow</span>
          </div>
          <div className="max-w-xl">
            <div className="mb-6 h-px w-16 bg-[#F5B69E]" />
            <h1 className="text-5xl font-semibold leading-tight tracking-tight text-white">
              Move work forward, one task at a time.
            </h1>
            <p className="mt-5 max-w-md text-lg leading-8 text-slate-300">
              A focused workspace for planning, prioritizing, and completing your team&apos;s best work.
            </p>
          </div>
          <p className="text-sm text-slate-500">&copy; {new Date().getFullYear()} TaskFlow</p>
        </section>
        <section className="flex items-center justify-center px-5 py-10 sm:px-10">
          {children}
        </section>
      </div>
    </main>
  )
}
