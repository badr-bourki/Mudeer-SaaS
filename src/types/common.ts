export type ExpenseCategory =
  | 'office'
  | 'transport'
  | 'utilities'
  | 'marketing'
  | 'salary'
  | 'taxes'
  | 'other'

export interface Expense {
  id: string
  company_id: string
  category: ExpenseCategory
  description: string
  amount: number      // MAD
  expense_date: string
  attachment_url?: string
  created_at: string
}

export type ProductType = 'product' | 'service'

export interface Product {
  id: string
  company_id: string
  name: string
  name_ar?: string
  description?: string
  type: ProductType
  unit_price: number    // MAD
  tva_rate: 0 | 7 | 10 | 14 | 20
  unit?: string         // e.g. "heure", "unité", "kg"
  is_active: boolean
  created_at: string
}
