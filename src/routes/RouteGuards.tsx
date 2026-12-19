import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { AppShell } from '../components/AppShell'

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}

export function PublicRoute() {
  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />
  if (user) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export function LoadingScreen() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#210635]">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#420D4B] border-t-[#6667AB]" />
    </div>
  )
}
