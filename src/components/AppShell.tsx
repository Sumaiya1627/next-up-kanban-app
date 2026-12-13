import { useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Icon } from './Icon'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'grid' },
  { to: '/tasks', label: 'My Tasks', icon: 'check' },
  { to: '/projects', label: 'Projects', icon: 'folder' },
  { to: '/calendar', label: 'Calendar', icon: 'calendar' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
  { to: '/profile', label: 'Profile', icon: 'user' },
]

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const name = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
  const initials = String(name).split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()

  async function logout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center justify-between px-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#8DB9F0] text-lg font-bold text-slate-900">T</div>
          {!collapsed && <span className="text-lg font-semibold text-slate-900">TaskFlow</span>}
        </div>
        <button type="button" onClick={() => setCollapsed((value) => !value)} className="hidden h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-[#E9E8F8] lg:grid" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          <Icon name="menu" />
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `sidebar-link relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${
              isActive ? 'bg-[#E9E8F8] text-slate-900' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute left-0 h-6 w-1 rounded-r-full bg-[#8DB9F0]" />}
                <Icon name={item.icon} className="h-5 w-5 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-100 p-3">
        <button type="button" onClick={logout} className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-500 hover:bg-[#F5B69E]/20 hover:text-slate-900" title="Log out">
          <Icon name="logout" className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Log out</span>}
        </button>
        <div className="mt-2 flex items-center gap-3 rounded-xl bg-[#E9E8F8]/60 p-2">
          {profile?.avatar_url ? (
            <img src={String(profile.avatar_url)} alt="" className="h-9 w-9 rounded-lg object-cover" />
          ) : (
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#F5B69E] text-xs font-bold text-slate-900">{initials}</div>
          )}
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{String(name)}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#E9E8F8]/40">
      <aside className={`fixed inset-y-0 left-0 z-40 hidden border-r border-slate-100 bg-white transition-[width] duration-300 lg:block ${collapsed ? 'w-[76px]' : 'w-[248px]'}`}>
        {sidebar}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-slate-950/25 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />
          <aside className="absolute inset-y-0 left-0 w-[280px] bg-white shadow-2xl">{sidebar}</aside>
        </div>
      )}
      <div className={`min-h-screen transition-[padding] duration-300 ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-[248px]'}`}>
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-100 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:hidden">
          <button type="button" onClick={() => setMobileOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700" aria-label="Open navigation">
            <Icon name="menu" />
          </button>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#8DB9F0] font-bold text-slate-900">T</div>
            <span className="font-semibold">TaskFlow</span>
          </div>
          <div className="h-10 w-10" />
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
