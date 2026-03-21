import { create } from 'zustand'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Product } from '@/types'

// ── Zustand UI State ──────────────────────────────────────────────

interface ProductsState {
  isDrawerOpen: boolean
  selectedProduct: Product | null
  searchQuery: string
  typeFilter: 'all' | 'product' | 'service'
  openDrawer: (product?: Product | null) => void
  closeDrawer: () => void
  setSearchQuery: (q: string) => void
  setTypeFilter: (filter: 'all' | 'product' | 'service') => void
}

export const useProductsStore = create<ProductsState>((set) => ({
  isDrawerOpen: false,
  selectedProduct: null,
  searchQuery: '',
  typeFilter: 'all',

  openDrawer: (product = null) => set({ isDrawerOpen: true, selectedProduct: product }),
  closeDrawer: () => set({ isDrawerOpen: false, selectedProduct: null }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setTypeFilter: (filter) => set({ typeFilter: filter }),
}))

// ── TanStack Query Hooks ──────────────────────────────────────────

export function useProducts(companyId: string | undefined, search: string = '') {
  return useQuery({
    queryKey: ['products', companyId, search],
    queryFn: async () => {
      if (!companyId) return []
      
      let query = supabase
        .from('products')
        .select('*')
        .eq('company_id', companyId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (search) {
        query = query.or(`name.ilike.%${search}%,name_fr.ilike.%${search}%`)
      }

      const { data, error } = await query
      if (error) throw error
      return data as Product[]
    },
    enabled: !!companyId,
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (product: Omit<Product, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('products')
        .insert([product])
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['products', variables.company_id] })
    },
  })
}

export function useUpdateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Product> & { id: string }) => {
      const { data, error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['products', data.company_id] })
    },
  })
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, companyId }: { id: string; companyId: string }) => {
      // Soft delete
      const { error } = await supabase
        .from('products')
        .update({ is_active: false })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['products', variables.companyId] })
    },
  })
}
