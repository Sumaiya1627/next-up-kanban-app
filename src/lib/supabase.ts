import { createClient, type SupportedStorage } from '@supabase/supabase-js'

export const REMEMBER_ME_KEY = 'taskflow_remember_me'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

const authStorage: SupportedStorage = {
  getItem(key) {
    const remember = localStorage.getItem(REMEMBER_ME_KEY) !== 'false'
    return remember ? localStorage.getItem(key) : sessionStorage.getItem(key)
  },
  setItem(key, value) {
    const remember = localStorage.getItem(REMEMBER_ME_KEY) !== 'false'
    ;(remember ? localStorage : sessionStorage).setItem(key, value)
  },
  removeItem(key) {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  },
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  { auth: { storage: authStorage, persistSession: true, autoRefreshToken: true } },
)
