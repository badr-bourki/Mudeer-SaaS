import { useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'

export function useAuth() {
  const { user, company, isAuthenticated, isLoading, initialize } = useAuthStore()

  useEffect(() => {
    // Only initialize once on mount
    initialize()
  }, [initialize])

  const isTrialExpired = (): boolean => {
    if (!company) return false
    if (company.plan !== 'trial') return false
    return new Date(company.trial_ends_at).getTime() < Date.now()
  }

  const daysLeftInTrial = (): number => {
    if (!company || company.plan !== 'trial') return 0
    const diff = new Date(company.trial_ends_at).getTime() - Date.now()
    if (diff <= 0) return 0
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }

  return {
    user,
    company,
    isAuthenticated,
    isLoading,
    isTrialExpired,
    daysLeftInTrial
  }
}
