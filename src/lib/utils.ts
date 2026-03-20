import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { TVARate } from '@/types'
import type { InvoiceItem, InvoiceTotals } from '@/types/invoice'

// --- className helper ---
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// --- MAD currency formatter ---
// Output: "12,500.00 DH"
export function formatMAD(amount: number): string {
  return (
    new Intl.NumberFormat('fr-MA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount) + ' DH'
  )
}

// --- TVA label ---
export function formatTVA(rate: TVARate): string {
  if (rate === 0) return 'معفى — Exonéré'
  return `TVA ${rate}%`
}

// --- Moroccan phone validator ---
const moroccanPhoneRe = /^(06|07|05|08)\d{8}$/
export function isValidMoroccanPhone(phone: string): boolean {
  return moroccanPhoneRe.test(phone.replace(/\s/g, ''))
}

// --- ICE validator (15 digits) ---
export function isValidICE(ice: string): boolean {
  return /^\d{15}$/.test(ice.replace(/\s/g, ''))
}

// --- Compute invoice totals ---
export function computeInvoiceTotals(items: InvoiceItem[]): InvoiceTotals {
  const tvaMap = new Map<TVARate, { base: number; amount: number }>()

  let subtotal = 0

  for (const item of items) {
    const lineBase =
      item.quantity * item.unit_price * (1 - item.discount_pct / 100)
    subtotal += lineBase
    const tvaBefore = tvaMap.get(item.tva_rate)
    const lineVAT = lineBase * (item.tva_rate / 100)
    tvaMap.set(item.tva_rate, {
      base: (tvaBefore?.base ?? 0) + lineBase,
      amount: (tvaBefore?.amount ?? 0) + lineVAT,
    })
  }

  const tva_breakdown = Array.from(tvaMap.entries()).map(([rate, v]) => ({
    rate,
    ...v,
  }))

  const total_tva = tva_breakdown.reduce((s, b) => s + b.amount, 0)

  return { subtotal, tva_breakdown, total_tva, total: subtotal + total_tva }
}

// --- IS (Impôt sur les Sociétés) rate ---
export function isRate(annualProfit: number): number {
  if (annualProfit <= 300_000) return 0.1
  if (annualProfit <= 1_000_000) return 0.2
  return 0.31
}

// --- Invoice number generator ---
export function generateInvoiceNumber(
  prefix: 'FAC' | 'DEV',
  year: number,
  sequence: number,
): string {
  return `${prefix}-${year}-${String(sequence).padStart(4, '0')}`
}

// --- Truncate text ---
export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str
  return str.slice(0, maxLen - 1) + '…'
}

// --- Relative date (Arabic) ---
export function relativeDate(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime()
  const days = Math.floor(diff / 86_400_000)
  if (days === 0) return 'اليوم'
  if (days === 1) return 'أمس'
  if (days < 7) return `منذ ${days} أيام`
  if (days < 30) return `منذ ${Math.floor(days / 7)} أسابيع`
  if (days < 365) return `منذ ${Math.floor(days / 30)} أشهر`
  return `منذ ${Math.floor(days / 365)} سنة`
}
