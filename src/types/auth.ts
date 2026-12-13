import type { User } from '@supabase/supabase-js'

export type Profile = {
  id: string
  full_name?: string | null
  avatar_url?: string | null
  [key: string]: unknown
}

export type AuthUser = User
