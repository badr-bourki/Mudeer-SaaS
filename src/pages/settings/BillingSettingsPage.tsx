import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Activity, TrendingUp, CheckCircle2 } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useAuth } from '@/hooks/useAuth'
import { useT } from '@/i18n'
import { ROUTES } from '@/router'
import { formatCurrency, formatDate } from '@/lib/formatters'

import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

export default function BillingSettingsPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  const { daysLeftInTrial } = useAuth()

  if (!company) return null

  const plans = [
    {
      id: 'starter',
      name: 'Starter',
      price: 150,
      limits: lang === 'ar' ? 'حتى 20 عميل في الشهر' : 'Jusqu\'à 20 clients/mois',
      features: [
        'إنشاء فواتير غير محدودة',
        'تصدير الفواتير بصيغة PDF',
        'تتبع المصروفات والأرباح'
      ],
      featuresFr: [
        'Factures en illimité',
        'Export PDF des factures',
        'Suivi des dépenses et bénéfices'
      ]
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 300,
      popular: true,
      limits: lang === 'ar' ? 'حتى 100 عميل في الشهر' : 'Jusqu\'à 100 clients/mois',
      features: [
        'كل ميزات Starter',
        'إرسال الفواتير عبر WhatsApp',
        'تنبيهات للمدفوعات المتأخرة',
        'لوحة بيانات وتقارير ضريبية (TVA, IS)'
      ],
      featuresFr: [
        'Tout le plan Starter',
        'Envoi des factures par WhatsApp',
        'Alertes pour les retards de paiement',
        'Tableau de bord et rapports fiscaux (TVA, IS)'
      ]
    },
    {
      id: 'business',
      name: 'Business',
      price: 600,
      limits: lang === 'ar' ? 'عدد عملاء غير محدود' : 'Clients illimités',
      features: [
        'كل ميزات Pro',
        'دعم فني وتوجيه مخصص (VIP)',
        'وصول متعدد المستخدمين (قريباً)'
      ],
      featuresFr: [
        'Tout le plan Pro',
        'Support et assistance dédiée (VIP)',
        'Accès multi-utilisateurs (Bientôt)'
      ]
    }
  ]

  const currentPlanIndex = plans.findIndex(p => p.id === company.plan)

  return (
    <div className="max-w-5xl mx-auto pb-12 animate-fade-in">
      <div className="mb-6">
        <Link to={ROUTES.settings} className="text-sm font-medium text-muted hover:text-ink flex items-center gap-2 w-max">
          {lang === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          {lang === 'ar' ? 'العودة للإعدادات' : 'Retour'}
        </Link>
      </div>

      <PageHeader 
        title={lang === 'ar' ? 'الاشتراك والدفع' : 'Abonnement & Facturation'} 
        subtitle={lang === 'ar' ? 'إدارة خطتك الحالية وتجديد الاشتراك' : 'Gérez votre plan et renouveler votre abonnement'}
      />

      {/* Current Status Box */}
      <Card className="p-6 md:p-8 mt-6 bg-accent-light/30 border-accent/20 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-xl font-bold text-ink flex items-center gap-2">
              <Activity className="w-5 h-5 text-accent" />
              {lang === 'ar' ? 'الخطة الحالية:' : 'Plan Actuel:'} 
              <span className="capitalize text-accent">{company.plan}</span>
            </h3>
            {company.plan === 'trial' && (
              <Badge variant="yellow">{lang === 'ar' ? 'تجربة مجانية' : 'Essai Gratuit'}</Badge>
            )}
            {company.plan !== 'trial' && (
              <Badge variant="blue">{lang === 'ar' ? 'مفعل' : 'Actif'}</Badge>
            )}
          </div>
          
          <div className="text-muted text-sm space-y-1">
             <p>
               {lang === 'ar' ? 'الشركة: ' : 'Entreprise: '} <strong className="font-sans text-ink">{company.name}</strong>
             </p>
             {company.plan === 'trial' ? (
               <p>
                 {lang === 'ar' ? 'تنتهي التجربة في:' : 'L\'essai se termine le:'} <strong>{formatDate(company.trial_ends_at, lang)}</strong> 
                 <span className="text-warning ml-2 font-bold px-2 py-0.5 bg-warning/10 rounded">
                   {lang === 'ar' ? `متبقي ${daysLeftInTrial()} يوم` : `Reste ${daysLeftInTrial()} jours`}
                 </span>
               </p>
             ) : (
               <p>
                 {lang === 'ar' ? 'تاريخ التجديد:' : 'Renouvellement le:'} <strong>{formatDate(company.trial_ends_at, lang)}</strong> 
               </p>
             )}
          </div>
        </div>

        <div>
           {company.plan === 'trial' ? (
             <Button variant="primary" className="w-full md:w-auto px-8 gap-2 shadow-lg" onClick={() => window.scrollTo({ top: 500, behavior: 'smooth'})}>
                <TrendingUp className="w-4 h-4" />
                {lang === 'ar' ? 'قم بالترقية الآن' : 'Mettre à niveau'}
             </Button>
           ) : (
             <Button variant="secondary" className="w-full md:w-auto">
                {lang === 'ar' ? 'إدارة طريقة الدفع' : 'Gérer la carte de paiement'}
             </Button>
           )}
        </div>
      </Card>

      <h3 className="text-2xl font-bold text-ink mt-16 mb-8 text-center" id="plans">
        {lang === 'ar' ? 'الخطط والأسعار' : 'Plans & Tarifs'}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card 
            key={plan.id} 
            className={`p-6 relative flex flex-col ${plan.popular ? 'border-2 border-accent shadow-xl transform md:-translate-y-2' : ''}`}
          >
            {plan.popular && (
               <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-accent text-white text-xs font-bold px-3 py-1 rounded-full">
                 {lang === 'ar' ? 'الأكثر شعبية' : 'Le plus populaire'}
               </div>
            )}
            <h4 className="text-xl font-bold text-ink mb-2">{plan.name}</h4>
            <div className="flex items-end gap-1 mb-2 ltr">
              <span className="text-3xl font-mono font-bold text-ink">{plan.price}</span>
              <span className="text-muted text-sm font-bold mb-1">MAD/{lang === 'ar' ? 'شهر' : 'mois'}</span>
            </div>
            <p className="text-sm font-bold text-accent mb-6 bg-accent-light/50 px-3 py-1.5 rounded w-max">
              {plan.limits}
            </p>
            
            <ul className="space-y-3 mb-8 flex-1">
              {(lang === 'ar' ? plan.features : plan.featuresFr).map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-ink">
                  <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <Button 
              variant={plan.popular ? 'primary' : 'secondary'} 
              className="w-full"
              disabled={company.plan === plan.id}
            >
              {company.plan === plan.id 
                ? (lang === 'ar' ? 'خطتك الحالية' : 'Votre plan actuel') 
                : (lang === 'ar' ? `اختيار ${plan.name}` : `Choisir ${plan.name}`)
              }
            </Button>
          </Card>
        ))}
      </div>
      
    </div>
  )
}
