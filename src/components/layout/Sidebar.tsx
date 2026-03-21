
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  FileText,
  TrendingDown,
  Package,
  BarChart3,
  Settings,
  LogOut,
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { useT } from '@/i18n'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { ROUTES } from '@/router'

// Temporary plan limits lookup until PLANS constant is re-integrated in auth
const planNames: Record<string, { ar: string; fr: string }> = {
  trial: { ar: 'تجريبي', fr: 'Essai' },
  starter: { ar: 'مبتدئ', fr: 'Starter' },
  pro: { ar: 'احترافي', fr: 'Pro' },
  business: { ar: 'أعمال', fr: 'Business' },
}

export function Sidebar() {
  const { company, logout } = useAuthStore()
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const navigate = useNavigate()
  const { t, i18n } = useT()

  const navItems = [
    {
      to: ROUTES.dashboard,
      icon: LayoutDashboard,
      labelAr: 'لوحة التحكم',
      labelFr: 'Tableau de bord',
    },
    {
      to: ROUTES.clients,
      icon: Users,
      labelAr: 'العملاء',
      labelFr: 'Clients',
    },
    {
      to: ROUTES.invoices,
      icon: FileText,
      labelAr: 'الفواتير',
      labelFr: 'Factures',
    },
    {
      to: ROUTES.expenses,
      icon: TrendingDown,
      labelAr: 'المصاريف',
      labelFr: 'Dépenses',
    },
    {
      to: ROUTES.products,
      icon: Package,
      labelAr: 'المنتجات',
      labelFr: 'Produits',
    },
    {
      to: ROUTES.reports,
      icon: BarChart3,
      labelAr: 'التقارير',
      labelFr: 'Rapports',
    },
    {
      to: ROUTES.settings,
      icon: Settings,
      labelAr: 'الإعدادات',
      labelFr: 'Paramètres',
    },
  ]

  const handleSignOut = async () => {
    await logout()
    navigate('/login')
  }

  const closeMobile = () => {
    if (window.innerWidth < 1024 && !sidebarCollapsed) toggleSidebar()
  }

  const planName = company?.plan
    ? planNames[company.plan]?.[i18n.language as 'ar' | 'fr'] || company.plan
    : ''

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 bg-ink/20 z-40 lg:hidden transition-opacity',
          !sidebarCollapsed ? 'opacity-100 visible' : 'opacity-0 invisible'
        )}
        onClick={() => { if (!sidebarCollapsed) toggleSidebar() }}
      />
      <aside
        className={cn(
          'fixed top-0 bottom-0 right-0 w-[240px] bg-surface border-l border-border z-50 flex flex-col transition-transform duration-300',
          sidebarCollapsed && 'translate-x-full lg:translate-x-0'
        )}
      >
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Mudeer" className="w-8 h-8 object-contain" />
            <h1 className="text-3xl font-heading font-extrabold text-ink tracking-tight">
              مدير<span className="text-accent">.</span>
            </h1>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMobile}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors font-medium',
                    isActive
                      ? 'bg-accent-light text-accent font-bold'
                      : 'text-muted hover:bg-bg hover:text-ink'
                  )
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[15px]">{item.labelAr}</span>
                  <span className="text-[11px] opacity-70 leading-none mt-0.5">
                    {item.labelFr}
                  </span>
                </div>
              </NavLink>
            )
          })}
        </nav>

        <div className="p-4 border-t border-border">
          {company && (
            <div className="mb-4 px-3">
              <p className="text-sm font-semibold truncate" title={company.name}>
                {company.name}
              </p>
              <Badge variant="blue" className="mt-2 text-[10px]">
                {planName}
              </Badge>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-muted hover:bg-danger/10 hover:text-danger transition-colors font-medium"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <div className="flex flex-col text-start">
              <span className="text-[15px]">{t('nav.logout')}</span>
            </div>
          </button>
        </div>
      </aside>
    </>
  )
}
