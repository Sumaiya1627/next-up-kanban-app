import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
      <div className="text-center">
        <p className="text-sm font-semibold text-slate-600">404</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Page not found</h1>
        <Link to="/dashboard" className="mt-6 inline-block rounded-lg bg-[#8DB9F0] px-4 py-2.5 text-sm font-semibold text-slate-900">
          Go to dashboard
        </Link>
      </div>
    </main>
  )
}
