/**
 * Mudeer — Formatters
 * All currency, date, phone, invoice number, and Arabic numeral utilities.
 * NEVER use console.log here — import logger if needed.
 */

// ── Currency ──────────────────────────────────────────────────

/**
 * Format a MAD amount.
 * @example formatCurrency(12500) // "12,500.00 DH"
 */
export function formatCurrency(n: number): string {
  return (
    new Intl.NumberFormat('fr-MA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n) + ' DH'
  )
}

// ── Invoice Totals ────────────────────────────────────────────

export function computeInvoiceTotals(items: { qty: number; price: number; tva: number }[]) {
  const subtotal = items.reduce((acc, item) => acc + item.qty * item.price, 0)
  
  const tva_breakdown = items.reduce((acc: {rate: number, amount: number}[], item) => {
    const amount = item.qty * item.price * (item.tva / 100)
    const existing = acc.find(x => x.rate === item.tva)
    if (existing) {
      existing.amount += amount
    } else if (item.tva > 0) {
      acc.push({ rate: item.tva, amount })
    }
    return acc
  }, []).sort((a, b) => a.rate - b.rate)
  
  const total_tva = tva_breakdown.reduce((acc, item) => acc + item.amount, 0)
  const total = subtotal + total_tva
  
  return { subtotal, tva_breakdown, total_tva, total }
}

// ── Date ──────────────────────────────────────────────────────

const ARABIC_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'ماي', 'يونيو',
  'يوليوز', 'غشت', 'شتنبر', 'أكتوبر', 'نونبر', 'دجنبر',
]

const FRENCH_MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
]

/**
 * Format a date in a human-readable bilingual form.
 * @example formatDate('2025-06-15', 'ar') // "15 يونيو 2025"
 * @example formatDate('2025-06-15', 'fr') // "15 juin 2025"
 */
export function formatDate(d: string | Date, lang: 'ar' | 'fr' = 'ar'): string {
  const date = typeof d === 'string' ? new Date(d) : d
  const day = date.getDate()
  const month = lang === 'ar'
    ? ARABIC_MONTHS[date.getMonth()]
    : FRENCH_MONTHS[date.getMonth()]
  const year = date.getFullYear()
  return `${day} ${month} ${year}`
}

/**
 * Format a date as ISO YYYY-MM-DD string.
 * @example formatDateISO(new Date()) // "2025-06-15"
 */
export function formatDateISO(d: Date = new Date()): string {
  return d.toISOString().split('T')[0]
}

// ── Phone ─────────────────────────────────────────────────────

/**
 * Format a Moroccan phone number for display.
 * @example formatPhone('0612345678') // "06 12 34 56 78"
 */
export function formatPhone(p: string): string {
  const digits = p.replace(/\D/g, '')
  if (digits.length === 10) {
    return digits.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5')
  }
  return p
}

/**
 * Format phone for WhatsApp API (international format, no +).
 * @example formatWAPhone('0612345678') // "212612345678"
 */
export function formatWAPhone(p: string): string {
  const digits = p.replace(/\D/g, '')
  // Strip leading 0 and prepend Morocco country code
  if (digits.startsWith('0')) {
    return '212' + digits.slice(1)
  }
  // Already looks international
  if (digits.startsWith('212')) return digits
  return '212' + digits
}

// ── Invoice Number ────────────────────────────────────────────

/**
 * Generate the next invoice number.
 * @example generateInvoiceNumber('INV-2025-041') // "INV-2025-042"
 * @example generateInvoiceNumber(null) // "INV-2026-001"
 */
export function generateInvoiceNumber(last: string | null): string {
  const year = new Date().getFullYear()
  if (!last) return `INV-${year}-001`

  const parts = last.split('-')
  const lastYear = parseInt(parts[1] ?? '0', 10)
  const lastSeq = parseInt(parts[2] ?? '0', 10)

  if (lastYear < year) {
    // New year — reset sequence
    return `INV-${year}-001`
  }

  const next = String(lastSeq + 1).padStart(3, '0')
  return `INV-${year}-${next}`
}

// ── Arabic Number Words ───────────────────────────────────────

// Masculine ones (درهم is masculine)
const ONES_M = [
  '', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة',
  'ستة', 'سبعة', 'ثمانية', 'تسعة',
]
const TEENS = [
  'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر',
  'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر',
]
const TENS = [
  '', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون',
  'ستون', 'سبعون', 'ثمانون', 'تسعون',
]
const HUNDREDS = [
  '', 'مائة', 'مئتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة',
  'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة',
]

function threeDigitWords(n: number): string {
  if (n === 0) return ''
  const h = Math.floor(n / 100)
  const remainder = n % 100
  const parts: string[] = []

  if (h > 0) parts.push(HUNDREDS[h])

  if (remainder > 0) {
    if (remainder < 10) {
      parts.push(ONES_M[remainder])
    } else if (remainder < 20) {
      parts.push(TEENS[remainder - 10])
    } else {
      const t = Math.floor(remainder / 10)
      const o = remainder % 10
      if (o === 0) {
        parts.push(TENS[t])
      } else {
        parts.push(`${ONES_M[o]} و${TENS[t]}`)
      }
    }
  }

  return parts.join(' و')
}

/**
 * Convert a MAD amount to Arabic words.
 * Handles integers only — centimes support omitted for invoices.
 * @example numberToArabicWords(12500) // "اثنا عشر ألفاً وخمسمائة درهم"
 */
export function numberToArabicWords(n: number): string {
  const whole = Math.round(n)
  if (whole === 0) return 'صفر درهم'
  if (whole === 1) return 'درهم واحد'
  if (whole === 2) return 'درهمان'

  const parts: string[] = []
  const millions = Math.floor(whole / 1_000_000)
  const thousands = Math.floor((whole % 1_000_000) / 1_000)
  const remainder = whole % 1_000

  if (millions > 0) {
    if (millions === 1) parts.push('مليون')
    else if (millions === 2) parts.push('مليونان')
    else if (millions <= 10) parts.push(`${threeDigitWords(millions)} ملايين`)
    else parts.push(`${threeDigitWords(millions)} مليون`)
  }

  if (thousands > 0) {
    if (thousands === 1) parts.push('ألف')
    else if (thousands === 2) parts.push('ألفان')
    else if (thousands <= 10) parts.push(`${threeDigitWords(thousands)} آلاف`)
    else parts.push(`${threeDigitWords(thousands)} ألفاً`)
  }

  if (remainder > 0) {
    parts.push(threeDigitWords(remainder))
  }

  const cents = Math.round((n - whole) * 100)
  const mainText = parts.join(' و')

  if (cents > 0) {
    return `${mainText} درهم و${threeDigitWords(cents)} سنتيم`
  }
  return `${mainText} درهم`
}
