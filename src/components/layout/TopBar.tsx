import React from 'react'
import { Menu, Search, Bell } from 'lucide-react'
import { useUIStore } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'
import { useT, switchLang } from '@/i18n'

export function TopBar() {
  const { toggleSidebar } = useUIStore()
  const { user } = useAuthStore()
  const { t, i18n } = useT()
  const currentLang = i18n.language as 'ar' | 'fr'

  const toggleLang = () => {
    switchLang(currentLang === 'ar' ? 'fr' : 'ar')
  }

  // Placeholder title lookup, real app might use a hook or outlet context
  const getPageTitle = () => {
    const p = window.location.pathname
    if (p.includes('/dashboard')) return t('nav.dashboard')
    if (p.includes('/clients')) return t('nav.clients')
    if (p.includes('/invoices')) return t('nav.invoices')
    if (p.includes('/expenses')) return t('nav.expenses')
    if (p.includes('/products')) return t('nav.products')
    if (p.includes('/settings')) return t('nav.settings')
    if (p.includes('/reports')) return t('nav.reports')
    return t('app.name')
  }

  return (
    <header className="fixed top-0 left-0 right-0 lg:right-[240px] h-16 bg-surface/85 backdrop-blur border-b border-border z-30 px-4 sm:px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 -mr-2 text-ink lg:hidden rounded-md hover:bg-bg"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold hidden sm:block">
          {getPageTitle()}
        </h2>
      </div>

      <div className="flex-1 max-w-md mx-4 hidden md:block">
        <div className="relative">
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder={t('misc.search')}
            className="w-full bg-bg border border-border rounded-full py-2 pr-10 pl-4 text-sm focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button
          onClick={toggleLang}
          className="px-3 py-1.5 rounded-full text-xs font-bold bg-bg border border-border hover:bg-border transition-colors uppercase"
        >
          {currentLang === 'ar' ? 'FR' : 'عربي'}
        </button>

        <button className="relative p-2 text-muted hover:text-ink rounded-full hover:bg-bg transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1.5 w-2 h-2 rounded-full bg-danger border border-surface"></span>
        </button>

        <div className="h-8 w-8 rounded-full bg-accent text-white flex items-center justify-center font-bold text-sm select-none">
          {user?.email?.charAt(0).toUpperCase() || 'M'}
        </div>
      </div>
    </header>
  )
}
