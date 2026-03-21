import React from 'react'
import { Link } from 'react-router-dom'
import { Building2, User, CreditCard, ChevronLeft, ChevronRight } from 'lucide-react'
import { useT } from '@/i18n'
import { ROUTES } from '@/router'

import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'

export default function SettingsPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'

  const menuItems = [
    {
      to: ROUTES.settingsCompany,
      icon: <Building2 className="w-6 h-6 text-accent" />,
      title: lang === 'ar' ? 'إعدادات الشركة' : 'Paramètres de l\'entreprise',
      description: lang === 'ar' 
        ? 'تحديث بيانات شركتك (ICE, RC, IF) والعنوان والشعار' 
        : 'Mettre à jour vos informations légales et votre logo'
    },
    {
      to: ROUTES.settingsProfile,
      icon: <User className="w-6 h-6 text-accent" />,
      title: lang === 'ar' ? 'الملف الشخصي' : 'Profil utilisateur',
      description: lang === 'ar' 
        ? 'تغيير كلمة المرور وتفضيلات اللغة' 
        : 'Changer le mot de passe et vos préférences'
    },
    {
      to: ROUTES.settingsBilling,
      icon: <CreditCard className="w-6 h-6 text-accent" />,
      title: lang === 'ar' ? 'الاشتراك والدفع' : 'Abonnement & Facturation',
      description: lang === 'ar' 
        ? 'إدارة خطتك الحالية وتجديد الاشتراك' 
        : 'Gérer votre plan et renouveler votre abonnement'
    }
  ]

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-12">
      <PageHeader 
        title={lang === 'ar' ? 'الإعدادات' : 'Paramètres'}
        subtitle={lang === 'ar' ? 'إدارة حسابك وبيانات شركتك السحابية' : 'Gérez votre compte et votre entreprise'}
      />

      <div className="space-y-4 mt-8">
        {menuItems.map((item, idx) => (
          <Link key={idx} to={item.to} className="block group">
            <Card className="p-6 flex items-center justify-between hover:border-accent hover:shadow-[var(--shadow-md)] transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-accent-light flex items-center justify-center">
                  {item.icon}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-ink group-hover:text-accent transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted mt-1">{item.description}</p>
                </div>
              </div>
              <div className="text-muted group-hover:text-accent transition-colors">
                 {lang === 'ar' ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
