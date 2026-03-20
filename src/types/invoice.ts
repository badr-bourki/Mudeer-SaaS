import type { TVARate } from './user'

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'

export interface InvoiceItem {
  id: string
  description: string
  description_ar?: string
  quantity: number
  unit_price: number   // MAD
  tva_rate: TVARate
  discount_pct: number // 0-100
}

export interface Invoice {
  id: string
  company_id: string
  client_id: string
  number: string     // e.g. "FAC-2025-0042"
  status: InvoiceStatus
  issue_date: string // ISO date
  due_date: string
  items: InvoiceItem[]
  notes?: string
  notes_ar?: string
  payment_terms?: string
  created_at: string
  updated_at: string
}

export interface Quote {
  id: string
  company_id: string
  client_id: string
  number: string     // e.g. "DEV-2025-0007"
  status: QuoteStatus
  issue_date: string
  valid_until: string
  items: InvoiceItem[]
  notes?: string
  notes_ar?: string
  created_at: string
  updated_at: string
}

// Computed totals helper
export interface InvoiceTotals {
  subtotal: number      // before TVA, after discount
  tva_breakdown: { rate: TVARate; base: number; amount: number }[]
  total_tva: number
  total: number
}
