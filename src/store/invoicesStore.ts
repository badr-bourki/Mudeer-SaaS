import { create } from 'zustand'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Invoice, InvoiceItem, InvoiceWithDetails, Client } from '@/types'

// ── Zustand UI State ──────────────────────────────────────────────

interface InvoicesState {
  searchQuery: string
  statusFilter: string
  dateFilter: string
  setSearchQuery: (q: string) => void
  setStatusFilter: (filter: string) => void
  setDateFilter: (filter: string) => void
}

export const useInvoicesStore = create<InvoicesState>((set) => ({
  searchQuery: '',
  statusFilter: 'all',
  dateFilter: 'this_month',
  setSearchQuery: (q) => set({ searchQuery: q }),
  setStatusFilter: (f) => set({ statusFilter: f }),
  setDateFilter: (f) => set({ dateFilter: f }),
}))

// ── TanStack Query Hooks ──────────────────────────────────────────

export function useInvoices(companyId: string | undefined, search: string = '', status: string = 'all') {
  return useQuery({
    queryKey: ['invoices', companyId, search, status],
    queryFn: async () => {
      if (!companyId) return []
      
      let query = supabase
        .from('invoices')
        .select(`
          *,
          client:clients(*)
        `)
        .eq('company_id', companyId)
        .order('created_at', { ascending: false })

      if (status !== 'all') {
        query = query.eq('status', status)
      }

      if (search) {
        query = query.or(`number.ilike.%${search}%`)
      }

      const { data, error } = await query
      if (error) throw error
      
      return data as (Invoice & { client: Client })[]
    },
    enabled: !!companyId,
  })
}

export function useInvoiceDetails(id: string | undefined) {
  return useQuery({
    queryKey: ['invoice', id],
    queryFn: async () => {
      if (!id) return null
      
      const { data, error } = await supabase
        .from('invoices')
        .select(`
          *,
          client:clients(*),
          items:invoice_items(*)
        `)
        .eq('id', id)
        .single()
        
      if (error) throw error
      // Sort items by sort_order
      if (data && data.items) {
        data.items.sort((a: any, b: any) => a.sort_order - b.sort_order)
      }
      return data as InvoiceWithDetails
    },
    enabled: !!id,
  })
}

export function useCreateInvoice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ invoice, items }: { 
      invoice: Omit<Invoice, 'id' | 'created_at'>, 
      items: Omit<InvoiceItem, 'id' | 'invoice_id'>[] 
    }) => {
      
      // 1. Insert invoice
      const { data: createdInvoice, error: invError } = await supabase
        .from('invoices')
        .insert([invoice])
        .select()
        .single()
        
      if (invError) throw invError
      
      // 2. Insert items
      const itemsToInsert = items.map(item => ({
        ...item,
        invoice_id: createdInvoice.id
      }))
      
      const { error: itemsError } = await supabase
        .from('invoice_items')
        .insert(itemsToInsert)
        
      if (itemsError) {
        // Rollback strategy or let it fail (Supabase usually requires real RPC tx)
        throw itemsError
      }
      
      return createdInvoice
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['invoices', variables.invoice.company_id] })
    },
  })
}

export function useUpdateInvoiceStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status, companyId }: { id: string, status: string, companyId: string }) => {
      const { error } = await supabase
        .from('invoices')
        .update({ status })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['invoices', variables.companyId] })
      queryClient.invalidateQueries({ queryKey: ['invoice', variables.id] })
    },
  })
}
