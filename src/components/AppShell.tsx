import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Icon } from './Icon'
import backgroundImage from '../assets/4aa2fed555ac1f6b075cd28d0c35737a.jpg'
import logoImage from '../assets/logo.jpg'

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
  const companionRef = useRef<HTMLDivElement>(null)
  const name = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
  const initials = String(name).split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const touchDevice = window.matchMedia('(pointer: coarse)').matches
    if (reducedMotion || touchDevice || !companionRef.current) return

    let targetX = -30
    let targetY = -30
    let currentX = -30
    let currentY = -30
    let frame = 0

    const move = (event: MouseEvent) => {
      targetX = event.clientX - 11
      targetY = event.clientY - 11
    }

    const animate = () => {
      currentX += (targetX - currentX) * 0.22
      currentY += (targetY - currentY) * 0.22
      if (companionRef.current) {
        companionRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`
      }
      frame = requestAnimationFrame(animate)
    }

    window.addEventListener('mousemove', move, { passive: true })
    frame = requestAnimationFrame(animate)
    return () => {
      window.removeEventListener('mousemove', move)
      cancelAnimationFrame(frame)
    }
  }, [])

  async function logout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center justify-between px-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <img src={logoImage} alt="NextUp" className="h-10 w-10 shrink-0 rounded-xl object-cover" />
          {!collapsed && <span className="text-lg font-semibold text-[#F5D5E0]">NextUp</span>}
        </div>
        <button type="button" onClick={() => setCollapsed((value) => !value)} className="hidden h-9 w-9 place-items-center rounded-lg text-[#F5D5E0]/70 hover:bg-[#7B337E] lg:grid" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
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
              isActive ? 'bg-[#6667AB] text-[#210635]' : 'text-[#F5D5E0]/70 hover:bg-[#7B337E] hover:text-[#F5D5E0]'
            }`}
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute left-0 h-6 w-1 rounded-r-full bg-[#F5D5E0]" />}
                <Icon name={item.icon} className="h-5 w-5 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-[#F5D5E0]/10 p-3">
        <button type="button" onClick={logout} className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-[#F5D5E0]/70 hover:bg-[#7B337E] hover:text-[#F5D5E0]" title="Log out">
          <Icon name="logout" className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Log out</span>}
        </button>
        <div className="mt-2 flex items-center gap-3 rounded-xl bg-[#7B337E]/70 p-2">
          {profile?.avatar_url ? (
            <img src={String(profile.avatar_url)} alt="" className="h-9 w-9 rounded-lg object-cover" />
          ) : (
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#F5D5E0] text-xs font-bold text-[#420D4B]">{initials}</div>
          )}
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#F5D5E0]">{String(name)}</p>
              <p className="truncate text-xs text-[#F5D5E0]/70">{user?.email}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const canvasStyle = {
    '--app-background-image': `url("${backgroundImage}")`,
  } as CSSProperties

  return (
    <div className="app-canvas" style={canvasStyle}>
      <div ref={companionRef} className="cursor-companion" aria-hidden="true">
        <span className="cursor-companion__ear cursor-companion__ear--left" />
        <span className="cursor-companion__ear cursor-companion__ear--right" />
        <span className="cursor-companion__eye cursor-companion__eye--left" />
        <span className="cursor-companion__eye cursor-companion__eye--right" />
        <span className="cursor-companion__nose" />
        <span className="cursor-companion__mouth" />
      </div>
      <aside className={`fixed inset-y-0 left-0 z-40 hidden border-r border-[#F5D5E0]/10 bg-[#420D4B]/95 transition-[width] duration-300 lg:block ${collapsed ? 'w-[76px]' : 'w-[248px]'}`}>
        {sidebar}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-[#210635]/65" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />
          <aside className="mobile-drawer-enter absolute inset-y-0 left-0 w-[280px] max-w-[82vw] bg-[#420D4B] shadow-2xl sm:w-[320px]">{sidebar}</aside>
        </div>
      )}
      <div className={`min-h-screen transition-[padding] duration-300 ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-[248px]'}`}>
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#F5D5E0]/10 bg-[#420D4B]/95 px-4 sm:px-6 lg:hidden">
          <button type="button" onClick={() => setMobileOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-[#F5D5E0]/15 bg-[#420D4B] text-[#F5D5E0]" aria-label="Open navigation" aria-expanded={mobileOpen}>
            <Icon name="menu" />
          </button>
          <div className="flex items-center gap-2">
            <img src={logoImage} alt="NextUp" className="h-9 w-9 rounded-lg object-cover" />
            <span className="font-semibold text-[#F5D5E0]">NextUp</span>
          </div>
          <div className="h-10 w-10" />
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
