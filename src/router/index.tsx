import React from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute, GuestRoute, TrialExpiredRoute } from './guards'

// Route paths constants
export const ROUTES = {
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  onboarding: '/onboarding',
  dashboard: '/dashboard',
  clients: '/clients',
  clientDetail: (id: string) => `/clients/${id}`,
  invoices: '/invoices',
  invoiceNew: '/invoices/new',
  invoiceDetail: (id: string) => `/invoices/${id}`,
  invoiceEdit: (id: string) => `/invoices/${id}/edit`,
  products: '/products',
  expenses: '/expenses',
  reports: '/reports',
  reportsTva: '/reports/tva',
  reportsIs: '/reports/is',
  reportsAnnual: '/reports/annual',
  settings: '/settings',
  settingsCompany: '/settings/company',
  settingsProfile: '/settings/profile',
  settingsBilling: '/settings/billing',
} as const

// Lazy load all pages
const LoginPage = React.lazy(() => import('@/pages/auth/LoginPage'))
const RegisterPage = React.lazy(() => import('@/pages/auth/RegisterPage'))
const ForgotPasswordPage = React.lazy(() => import('@/pages/auth/ForgotPasswordPage'))
const OnboardingPage = React.lazy(() => import('@/pages/auth/OnboardingPage'))
const DashboardPage = React.lazy(() => import('@/pages/dashboard/DashboardPage'))
const ClientsPage = React.lazy(() => import('@/pages/clients/ClientsPage'))
const ClientProfilePage = React.lazy(() => import('@/pages/clients/ClientProfilePage'))
const InvoicesPage = React.lazy(() => import('@/pages/invoices/InvoicesPage'))
const NewInvoicePage = React.lazy(() => import('@/pages/invoices/NewInvoicePage'))
const InvoiceDetailPage = React.lazy(() => import('@/pages/invoices/InvoiceDetailPage'))
const InvoiceEditPage = React.lazy(() => import('@/pages/invoices/InvoiceEditPage'))
const ProductsPage = React.lazy(() => import('@/pages/products/ProductsPage'))
const ExpensesPage = React.lazy(() => import('@/pages/expenses/ExpensesPage'))
const TVAReportPage = React.lazy(() => import('@/pages/reports/TVAReportPage'))
const ISReportPage = React.lazy(() => import('@/pages/reports/ISReportPage'))
const AnnualReportPage = React.lazy(() => import('@/pages/reports/AnnualReportPage'))
const SettingsPage = React.lazy(() => import('@/pages/settings/SettingsPage'))
const CompanySettingsPage = React.lazy(() => import('@/pages/settings/CompanySettingsPage'))
const UserProfilePage = React.lazy(() => import('@/pages/settings/UserProfilePage'))
const BillingSettingsPage = React.lazy(() => import('@/pages/settings/BillingSettingsPage'))
const NotFoundPage = React.lazy(() => import('@/pages/NotFoundPage'))

// Create the router
export const router = createBrowserRouter([
  // Guest Routes (no layout)
  {
    element: <GuestRoute />,
    children: [
      { path: ROUTES.login, element: <LoginPage /> },
      { path: ROUTES.register, element: <RegisterPage /> },
      { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
    ]
  },
  
  // Onboarding (authenticated, no company, no layout)
  // ProtectedRoute handles this if company is null we redirect to onboarding
  // We need to bypass the standard ProtectedRoute company check for onboarding itself
  {
    path: ROUTES.onboarding,
    // Add custom auth check for onboarding later
    element: <OnboardingPage />
  },

  // Protected App Routes
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/', element: <Navigate to={ROUTES.dashboard} replace /> },
      {
        element: <AppLayout />,
        children: [
          {
            element: <TrialExpiredRoute />,
            children: [
              { path: ROUTES.dashboard, element: <DashboardPage /> },
              
              { path: ROUTES.clients, element: <ClientsPage /> },
              { path: '/clients/:id', element: <ClientProfilePage /> },
              
              { path: ROUTES.invoices, element: <InvoicesPage /> },
              { path: ROUTES.invoiceNew, element: <NewInvoicePage /> },
              { path: '/invoices/:id', element: <InvoiceDetailPage /> },
              { path: '/invoices/:id/edit', element: <InvoiceEditPage /> },
              
              { path: ROUTES.products, element: <ProductsPage /> },
              { path: ROUTES.expenses, element: <ExpensesPage /> },
              
              { path: ROUTES.reportsTva, element: <TVAReportPage /> },
              { path: ROUTES.reportsIs, element: <ISReportPage /> },
              { path: ROUTES.reportsAnnual, element: <AnnualReportPage /> },
              // Redirect /reports to /reports/tva
              { path: ROUTES.reports, element: <Navigate to={ROUTES.reportsTva} replace /> },
              
              { path: ROUTES.settingsCompany, element: <CompanySettingsPage /> },
              { path: ROUTES.settingsProfile, element: <UserProfilePage /> },
              { path: ROUTES.settingsBilling, element: <BillingSettingsPage /> },
              // Redirect /settings to /settings/company
              { path: ROUTES.settings, element: <Navigate to={ROUTES.settingsCompany} replace /> },
            ]
          }
        ]
      }
    ]
  },

  // 404 Catch-all
  { path: '*', element: <NotFoundPage /> },
])
