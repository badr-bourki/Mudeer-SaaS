import { create } from 'zustand'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Client } from '@/types'

// ── Zustand UI State ──────────────────────────────────────────────

interface ClientsState {
  isModalOpen: boolean
  selectedClient: Client | null
  searchQuery: string
  openModal: (client?: Client | null) => void
  closeModal: () => void
  setSearchQuery: (q: string) => void
}

export const useClientsStore = create<ClientsState>((set) => ({
  isModalOpen: false,
  selectedClient: null,
  searchQuery: '',
  openModal: (client = null) => set({ isModalOpen: true, selectedClient: client }),
  closeModal: () => set({ isModalOpen: false, selectedClient: null }),
  setSearchQuery: (q) => set({ searchQuery: q }),
}))

// ── TanStack Query Hooks ──────────────────────────────────────────

export function useClients(companyId: string | undefined, search: string = '') {
  return useQuery({
    queryKey: ['clients', companyId, search],
    queryFn: async () => {
      if (!companyId) return []
      
      let query = supabase
        .from('clients')
        .select('*')
        .eq('company_id', companyId)
        .neq('status', 'inactive')
        .order('created_at', { ascending: false })

      if (search) {
        query = query.or(`name.ilike.%${search}%,name_fr.ilike.%${search}%,ice.ilike.%${search}%`)
      }

      const { data, error } = await query
      if (error) throw error
      return data as Client[]
    },
    enabled: !!companyId,
  })
}

export function useCreateClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (client: Omit<Client, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('clients')
        .insert([client])
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['clients', variables.company_id] })
    },
  })
}

export function useUpdateClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Client> & { id: string }) => {
      const { data, error } = await supabase
        .from('clients')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['clients', data.company_id] })
    },
  })
}

export function useDeleteClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, companyId }: { id: string; companyId: string }) => {
      // Soft delete using status = 'inactive'
      const { error } = await supabase
        .from('clients')
        .update({ status: 'inactive' })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['clients', variables.companyId] })
    },
  })
}
