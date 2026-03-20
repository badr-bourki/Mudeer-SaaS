export type ClientStatus = 'active' | 'inactive'

export interface Client {
  id: string
  company_id: string
  name: string
  name_ar?: string
  email?: string
  phone?: string   // Moroccan format: /^(06|07|05|08)\d{8}$/
  ice?: string     // Optional client ICE
  address?: string
  city?: string
  notes?: string
  status: ClientStatus
  created_at: string
  updated_at: string
}
