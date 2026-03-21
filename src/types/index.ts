// =============================================================
// Mudeer — Comprehensive TypeScript Types
// =============================================================

// ── Primitive union types ──────────────────────────────────────

export type Plan = 'trial' | 'starter' | 'pro' | 'business'

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'late' | 'cancelled'

export type ClientStatus = 'active' | 'inactive' | 'prospect'

export type TVARate = 0 | 7 | 10 | 14 | 20

export type Lang = 'ar' | 'fr'

/** Bilingual error message — always carry both languages. */
export interface BilingualError {
  ar: string
  fr: string
}

/** Bilingual string for fields that appear in two languages. */
export interface BilingualString {
  ar: string
  fr: string
}

// ── Domain interfaces ──────────────────────────────────────────

/** Represents the authenticated user's company / tenant. */
export interface Company {
  id: string
  user_id: string
  name: string
  name_fr?: string
  ice: string          // Identifiant Commun de l'Entreprise — 15 digits
  rc: string           // Registre du Commerce
  if_num: string       // Identifiant Fiscal
  patente?: string     // Taxe professionnelle
  address: string
  city: string
  phone: string        // Moroccan format: 06/07/05/08 + 8 digits
  email: string
  logo_url?: string
  currency: 'MAD'      // Always MAD for Moroccan companies
  tva_rate: 0 | 7 | 10 | 14 | 20
  iban?: string
  bank_name?: string
  trial_ends_at: string  // ISO date — 60 days from registration
  plan: Plan
  created_at: string
}

/** Customer / client of the company. */
export interface Client {
  id: string
  company_id: string
  name: string
  name_fr?: string
  ice?: string
  phone?: string
  email?: string
  address?: string
  city?: string
  notes?: string
  status: ClientStatus
  created_at: string
}

/** Product or service in the company catalog. */
export interface Product {
  id: string
  company_id: string
  name: string
  name_fr?: string
  description?: string
  unit_price: number          // MAD, before TVA
  tva_rate: 0 | 7 | 10 | 14 | 20
  unit?: string               // e.g. "heure", "jour", "unité", "kg"
  category?: string
  is_active: boolean
  created_at: string
}

/** An invoice issued to a client. */
export interface Invoice {
  id: string
  company_id: string
  client_id: string
  number: string              // e.g. "INV-2025-042"
  date: string                // ISO date — issue date
  due_date: string            // ISO date — payment deadline
  status: InvoiceStatus
  lang: Lang                  // Language for PDF generation
  subtotal: number            // HT — before TVA
  tva_amount: number          // Total TVA
  total: number               // TTC — subtotal + tva_amount
  notes?: string
  sent_at?: string            // ISO datetime
  paid_at?: string            // ISO datetime
  created_at: string
}

/** A single line item on an invoice. */
export interface InvoiceItem {
  id: string
  invoice_id: string
  product_id?: string         // null when manually entered
  description: string         // Arabic description
  desc_fr?: string            // French description (for bilingual PDF)
  quantity: number
  unit_price: number          // MAD, HT
  tva_rate: 0 | 7 | 10 | 14 | 20
  total: number               // quantity * unit_price (before TVA)
  sort_order: number
}

/** Business expense record. */
export interface Expense {
  id: string
  company_id: string
  category: string            // e.g. "loyer", "transport", "fournitures"
  description: string
  amount: number              // MAD
  date: string                // ISO date
  receipt_url?: string
  is_recurring: boolean
  created_at: string
}

/** SaaS subscription for a company. */
export interface Subscription {
  id: string
  company_id: string
  plan: Plan
  status: 'active' | 'trial' | 'past_due' | 'cancelled'
  trial_ends_at: string       // ISO date
  current_period_end: string  // ISO date
  stripe_sub_id?: string
  price_dh: number            // Monthly price in MAD
}

// ── Helper types for form & query results ─────────────────────

/** Invoice with its client and line items populated. */
export interface InvoiceWithDetails extends Invoice {
  client: Client
  items: InvoiceItem[]
}

/** TVA breakdown for an invoice summary. */
export interface TVABreakdown {
  rate: 0 | 7 | 10 | 14 | 20
  base: number     // HT amount subject to this rate
  amount: number   // TVA amount
}

/** Computed invoice totals. */
export interface InvoiceTotals {
  subtotal: number
  tva_breakdown: TVABreakdown[]
  total_tva: number
  total: number
}
