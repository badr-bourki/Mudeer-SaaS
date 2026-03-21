import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { Company } from '@/types'
import { parseSupabaseError } from '@/lib/errors'
import type { User } from '@supabase/supabase-js'

interface AuthState {
  user: User | null
  company: Company | null
  isLoading: boolean
  isAuthenticated: boolean

  initialize: () => Promise<void>
  login: (email: string, pass: string) => Promise<void>
  register: (email: string, pass: string) => Promise<void>
  createCompany: (
    data: Pick<Company, 'name' | 'name_fr' | 'city' | 'phone' | 'email' | 'address' | 'ice' | 'rc' | 'if_num'>
  ) => Promise<void>
  updateCompany: (data: Partial<Company>) => Promise<void>
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  company: null,
  isLoading: true,
  isAuthenticated: false,

  initialize: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        set({ user: null, company: null, isLoading: false, isAuthenticated: false })
      } else {
        const user = session.user
        set({ user, isAuthenticated: true })
        
        // Fetch company
        const { data: companyData } = await supabase
          .from('companies')
          .select('*')
          .eq('user_id', user.id)
          .single()
          
        set({ company: companyData || null, isLoading: false })
      }

      // Subscribe to changes
      supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!session) {
          set({ user: null, company: null, isAuthenticated: false })
        } else {
          set({ user: session.user, isAuthenticated: true })
          if (!get().company) {
            const { data: companyData } = await supabase
              .from('companies')
              .select('*')
              .eq('user_id', session.user.id)
              .single()
            set({ company: companyData || null })
          }
        }
      })
    } catch (error) {
      console.error('Auth init error:', error)
      set({ isLoading: false })
    }
  },

  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw parseSupabaseError(error)
      
    if (data.user) {
      set({ user: data.user, isAuthenticated: true })
      const { data: companyData } = await supabase
        .from('companies')
        .select('*')
        .eq('user_id', data.user.id)
        .single()
      set({ company: companyData || null })
    }
  },

  register: async (email, password) => {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw parseSupabaseError(error)
    if (data.user) {
      set({ user: data.user, isAuthenticated: true })
    }
  },

  createCompany: async (data) => {
    const user = get().user
    if (!user) throw new Error('No user context')

    const { data: company, error } = await supabase
      .from('companies')
      .insert({
        ...data,
        user_id: user.id,
        currency: 'MAD',
        tva_rate: 20,
        plan: 'trial',
        // trial_ends_at is typically handled by DB default (computed) in a real setup
        // But we insert it here manually just in case:
        trial_ends_at: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString()
      })
      .select()
      .single()

    if (error) throw parseSupabaseError(error)
      
    // Insert dummy subscription
    await supabase.from('subscriptions').insert({
      company_id: company.id,
      plan: 'trial',
      status: 'active',
      trial_ends_at: company.trial_ends_at,
      current_period_end: company.trial_ends_at,
      price_dh: 0
    })

    set({ company })
  },

  updateCompany: async (data) => {
    const company = get().company
    if (!company) throw new Error('No company context')

    const { data: updated, error } = await supabase
      .from('companies')
      .update(data)
      .eq('id', company.id)
      .select()
      .single()

    if (error) throw parseSupabaseError(error)
    set({ company: updated })
  },

  logout: async () => {
    await supabase.auth.signOut()
    set({ user: null, company: null, isAuthenticated: false })
  }
}))
