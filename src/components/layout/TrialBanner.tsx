import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/router'
import { X, Clock } from 'lucide-react'
import { useT } from '@/i18n'

const STORAGE_KEY = 'mudeer_trial_banner_dismissed'

export function TrialBanner() {
  const { isTrialExpired, daysLeftInTrial, company } = useAuth()
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  
  const [isVisible, setIsVisible] = useState(false)
  const daysLeft = daysLeftInTrial()

  useEffect(() => {
    if (!company) return
    if (company.plan !== 'trial') return
    if (isTrialExpired()) return // Handled by TrialExpiredRoute

    // Show if 14 days or less
    if (daysLeft <= 14) {
      const dismissedAt = localStorage.getItem(STORAGE_KEY)
      if (dismissedAt) {
        const hoursSinceDismissal = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60)
        // Show again if dismissed more than 24 hours ago
        if (hoursSinceDismissal > 24) {
          setIsVisible(true)
        }
      } else {
        setIsVisible(true)
      }
    }
  }, [company, daysLeft, isTrialExpired])

  if (!isVisible) return null

  const handleDismiss = () => {
    localStorage.setItem(STORAGE_KEY, Date.now().toString())
    setIsVisible(false)
  }

  return (
    <div className="bg-warning text-white px-4 py-2 flex items-center justify-between text-sm animate-fade-in z-20 relative">
      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4" />
        <span className="font-medium">
          {lang === 'ar' 
            ? `متبقي ${daysLeft} يوم على انتهاء تجربتك المجانية —`
            : `Il vous reste ${daysLeft} jours d'essai gratuit —`}
        </span>
        <Link 
          to={ROUTES.settingsBilling} 
          className="font-bold underline hover:text-white/80 transition-colors"
        >
          {lang === 'ar' ? 'اشترك الآن' : 'Abonnez-vous'}
        </Link>
      </div>
      <button 
        onClick={handleDismiss}
        className="p-1 hover:bg-white/20 rounded-full transition-colors"
        aria-label={t('btn.close')}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
