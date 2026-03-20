/**
 * Mudeer — Router configuration
 * Centralizes all route paths as typed constants.
 * The actual <Routes> tree lives in src/App.tsx.
 */

export const ROUTES = {
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  clients: '/clients',
  invoices: '/invoices',
  invoiceNew: '/invoices/new',
  invoiceDetail: (id: string) => `/invoices/${id}`,
  quotes: '/quotes',
  products: '/products',
  expenses: '/expenses',
  reports: '/reports',
  settings: '/settings',
} as const
