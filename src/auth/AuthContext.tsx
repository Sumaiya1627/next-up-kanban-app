import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { isSupabaseConfigured, REMEMBER_ME_KEY, supabase } from '../lib/supabase'
import type { AuthUser, Profile } from '../types/auth'

type AuthContextValue = {
  user: AuthUser | null
  session: Session | null
  profile: Profile | null
  profileError: string | null
  loading: boolean
  signUp: (fullName: string, email: string, password: string) => Promise<{ confirmed: boolean }>
  signIn: (email: string, password: string, remember: boolean) => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function ensureConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const profileRequestId = useRef(0)
  const authEventVersion = useRef(0)

  const fetchProfile = useCallback(async (userId: string) => {
    const requestId = ++profileRequestId.current
    setProfile(null)
    setProfileError(null)
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url')
      .eq('id', userId)
      .maybeSingle()
    if (requestId !== profileRequestId.current) return
    if (error) {
      setProfile(null)
      setProfileError('Could not load your profile. Please try again.')
      return
    }
    setProfile((data as Profile | null) ?? null)
  }, [])

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || authEventVersion.current !== 0) return
      if (error) {
        setSession(null)
        setProfileError('Could not restore your session. Please sign in again.')
        setLoading(false)
        return
      }
      setSession(data.session)
      if (data.session?.user) {
        void fetchProfile(data.session.user.id)
      }
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      authEventVersion.current += 1
      setSession(nextSession)
      setLoading(false)
      if (nextSession?.user) {
        void fetchProfile(nextSession.user.id)
      } else {
        profileRequestId.current += 1
        setProfile(null)
        setProfileError(null)
      }
    })

    return () => {
      active = false
      profileRequestId.current += 1
      subscription.unsubscribe()
    }
  }, [fetchProfile])

  const value = useMemo<AuthContextValue>(() => ({
    user: session?.user ?? null,
    session,
    profile,
    profileError,
    loading,
    async signUp(fullName, email, password) {
      ensureConfigured()
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      })
      if (error) throw error
      return { confirmed: Boolean(data.session) }
    },
    async signIn(email, password, remember) {
      ensureConfigured()
      localStorage.setItem(REMEMBER_ME_KEY, remember ? 'true' : 'false')
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
    },
    async signOut() {
      ensureConfigured()
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      localStorage.removeItem(REMEMBER_ME_KEY)
    },
    async resetPassword(email) {
      ensureConfigured()
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error
    },
    async updatePassword(password) {
      ensureConfigured()
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
    },
  }), [loading, profile, profileError, session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
