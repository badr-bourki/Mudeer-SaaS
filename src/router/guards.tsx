import React from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useAuth } from '@/hooks/useAuth'
import { Spinner } from '@/components/ui/Spinner'
import { ROUTES } from './index'

function FullPageSpinner() {
  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center">
      <div className="flex items-center gap-3 mb-6 animate-pulse-soft">
        <img src="/logo.png" alt="Mudeer Logo" className="w-12 h-12 object-contain" />
        <h1 className="text-4xl font-heading font-extrabold text-ink">
          مدير<span className="text-accent">.</span>
        </h1>
      </div>
      <Spinner size="lg" className="text-accent" />
    </div>
  )
}

export function ProtectedRoute() {
  const { isAuthenticated, company, isLoading } = useAuthStore()

  if (isLoading) return <FullPageSpinner />
  if (!isAuthenticated) return <Navigate to={ROUTES.login} replace />
  if (!company) return <Navigate to="/onboarding" replace />

  return <Outlet />
}

export function GuestRoute() {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) return <FullPageSpinner />
  if (isAuthenticated) return <Navigate to={ROUTES.dashboard} replace />

  return <Outlet />
}

export function TrialExpiredRoute() {
  const { isTrialExpired, company } = useAuth()
  const location = useLocation()

  // Do not block access to billing settings to upgrade
  if (location.pathname === ROUTES.settings + '/billing') {
    return <Outlet />
  }

  if (isTrialExpired() && company?.plan === 'trial') {
    // Return the TrialExpired component (import will be resolved by router)
    // We export a placeholder now and it will be caught.
    const TrialExpiredPage = React.lazy(() => import('@/pages/TrialExpiredPage'))
    return (
      <React.Suspense fallback={<FullPageSpinner />}>
        <TrialExpiredPage />
      </React.Suspense>
    )
  }

  return <Outlet />
}
