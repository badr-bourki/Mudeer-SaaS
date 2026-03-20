import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Session, User } from '@supabase/supabase-js'
import type { AppUser, Company } from '@/types'
import { supabase } from '@/lib/supabase'

interface AuthState {
  session: Session | null
  supabaseUser: User | null
  appUser: AppUser | null
  company: Company | null
  isLoading: boolean
  setSession: (session: Session | null) => void
  setAppUser: (user: AppUser | null) => void
  setCompany: (company: Company | null) => void
  signOut: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      supabaseUser: null,
      appUser: null,
      company: null,
      isLoading: true,

      setSession: (session) =>
        set({ session, supabaseUser: session?.user ?? null }),

      setAppUser: (appUser) => set({ appUser }),

      setCompany: (company) => set({ company }),

      signOut: async () => {
        await supabase.auth.signOut()
        set({
          session: null,
          supabaseUser: null,
          appUser: null,
          company: null,
        })
      },
    }),
    {
      name: 'mudeer-auth',
      partialize: (state) => ({
        appUser: state.appUser,
        company: state.company,
      }),
    },
  ),
)
