import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#210635] px-5">
      <div className="text-center">
        <p className="text-sm font-semibold text-[#F5D5E0]/70">404</p>
        <h1 className="mt-2 text-3xl font-medium text-[#F5D5E0]">Page not found</h1>
        <Link to="/dashboard" className="mt-6 inline-block rounded-lg bg-[#6667AB] px-4 py-2.5 text-sm font-semibold text-[#210635]">
          Go to dashboard
        </Link>
      </div>
    </main>
  )
}
