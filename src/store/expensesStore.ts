import { create } from 'zustand'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Expense } from '@/types'

// ── Zustand UI State ──────────────────────────────────────────────

interface ExpensesState {
  isModalOpen: boolean
  selectedExpense: Expense | null
  monthFilter: string // e.g., '2023-10'
  openModal: (expense?: Expense | null) => void
  closeModal: () => void
  setMonthFilter: (m: string) => void
}

export const useExpensesStore = create<ExpensesState>((set) => {
  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  return {
    isModalOpen: false,
    selectedExpense: null,
    monthFilter: 'all', // or currentMonth to default to this month
    openModal: (expense = null) => set({ isModalOpen: true, selectedExpense: expense }),
    closeModal: () => set({ isModalOpen: false, selectedExpense: null }),
    setMonthFilter: (m) => set({ monthFilter: m }),
  }
})

// ── TanStack Query Hooks ──────────────────────────────────────────

export function useExpenses(companyId: string | undefined, monthFilter: string) {
  return useQuery({
    queryKey: ['expenses', companyId, monthFilter],
    queryFn: async () => {
      if (!companyId) return []
      
      let query = supabase
        .from('expenses')
        .select('*')
        .eq('company_id', companyId)
        .order('date', { ascending: false })

      if (monthFilter !== 'all') {
        // monthFilter format: 'YYYY-MM'
        const start = `${monthFilter}-01`
        // Get last day of month
        const [yyyy, mm] = monthFilter.split('-')
        const end = new Date(Number(yyyy), Number(mm), 0).toISOString().split('T')[0]
        
        query = query.gte('date', start).lte('date', end)
      }

      const { data, error } = await query
      if (error) throw error
      return data as Expense[]
    },
    enabled: !!companyId,
  })
}

export function useCreateExpense() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (expense: Omit<Expense, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('expenses')
        .insert([expense])
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['expenses', variables.company_id] })
    },
  })
}

export function useUpdateExpense() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Expense> & { id: string }) => {
      const { data, error } = await supabase
        .from('expenses')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['expenses', data.company_id] })
    },
  })
}

export function useDeleteExpense() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, companyId }: { id: string; companyId: string }) => {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['expenses', variables.companyId] })
    },
  })
}
