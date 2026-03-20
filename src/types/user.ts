// ========================
// Moroccan business types
// ========================

export type TVARate = 0 | 7 | 10 | 14 | 20

export type Plan = 'trial' | 'starter' | 'pro' | 'business'

export interface PlanDetails {
  id: Plan
  nameAr: string
  nameFr: string
  price: number // MAD/month
  maxClients: number | null // null = unlimited
  whatsapp: boolean
  maxUsers: number
}

export const PLANS: Record<Plan, PlanDetails> = {
  trial: {
    id: 'trial',
    nameAr: 'تجريبي',
    nameFr: 'Essai',
    price: 0,
    maxClients: 20,
    whatsapp: false,
    maxUsers: 1,
  },
  starter: {
    id: 'starter',
    nameAr: 'مبتدئ',
    nameFr: 'Starter',
    price: 59,
    maxClients: 50,
    whatsapp: false,
    maxUsers: 1,
  },
  pro: {
    id: 'pro',
    nameAr: 'احترافي',
    nameFr: 'Pro',
    price: 129,
    maxClients: null,
    whatsapp: true,
    maxUsers: 1,
  },
  business: {
    id: 'business',
    nameAr: 'أعمال',
    nameFr: 'Business',
    price: 249,
    maxClients: null,
    whatsapp: true,
    maxUsers: 5,
  },
}

export interface Company {
  id: string
  name: string
  nameAr?: string
  ice: string       // Identifiant Commun de l'Entreprise (15 digits)
  rc: string        // Registre du Commerce
  if_number: string // Identifiant Fiscal
  phone: string     // Moroccan format
  email: string
  address: string
  city: string
  logo_url?: string
  plan: Plan
  trial_ends_at: string // ISO date
  created_at: string
}

export interface AppUser {
  id: string
  email: string
  full_name: string
  full_name_ar?: string
  avatar_url?: string
  company_id: string
  role: 'owner' | 'admin' | 'member'
  created_at: string
}
