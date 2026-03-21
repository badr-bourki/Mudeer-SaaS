import React, { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Wallet, TrendingUp, CreditCard, AlertCircle, ArrowRight, FileText } from 'lucide-react'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend
} from 'recharts'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { ROUTES } from '@/router'
import { formatCurrency, formatDate } from '@/lib/formatters'

import { PageHeader } from '@/components/ui/PageHeader'
import { KPICard } from '@/components/ui/KPICard'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import type { Invoice, Expense } from '@/types'

export default function DashboardPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  const navigate = useNavigate()

  // -- Fetching Data for the last 6 months --
  const sixMonthsAgoDate = new Date()
  sixMonthsAgoDate.setMonth(sixMonthsAgoDate.getMonth() - 5)
  sixMonthsAgoDate.setDate(1)
  const startDateStr = sixMonthsAgoDate.toISOString().split('T')[0]

  const { data: invoices = [], isLoading: loadingInv } = useQuery({
    queryKey: ['dashboard_invoices', company?.id],
    queryFn: async () => {
      if (!company) return []
      const { data, error } = await supabase
        .from('invoices')
        .select('*, client:clients(name)')
        .eq('company_id', company.id)
        .gte('date', startDateStr)
        .order('date', { ascending: false })
      if (error) throw error
      return data as (Invoice & { client: { name: string } })[]
    },
    enabled: !!company
  })

  const { data: expenses = [], isLoading: loadingExp } = useQuery({
    queryKey: ['dashboard_expenses', company?.id],
    queryFn: async () => {
      if (!company) return []
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('company_id', company.id)
        .gte('date', startDateStr)
      if (error) throw error
      return data as Expense[]
    },
    enabled: !!company
  })

  const isLoading = loadingInv || loadingExp

  // -- Current Month Calculations --
  const currentMonthPrefix = new Date().toISOString().substring(0, 7) // "YYYY-MM"
  
  const currentMonthInvoices = invoices.filter(inv => 
    inv.date.startsWith(currentMonthPrefix) && inv.status !== 'cancelled' && inv.status !== 'draft'
  )
  const currentMonthRevenue = currentMonthInvoices.reduce((sum, inv) => sum + inv.total, 0)
  
  const currentMonthExpenses = expenses.filter(exp => exp.date.startsWith(currentMonthPrefix))
  const currentMonthExpensesTotal = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0)
  
  const currentNetProfit = currentMonthRevenue - currentMonthExpensesTotal
  
  const outstandingTotal = invoices
    .filter((inv: Invoice) => inv.status === 'sent' || inv.status === 'late')
    .reduce((sum: number, inv: Invoice) => sum + inv.total, 0)

  // -- Chart Data Generation (Last 6 Months) --
  const chartData = useMemo(() => {
    const months: Record<string, { name: string; sortKey: string; revenue: number; expenses: number }> = {}
    
    // Initialize last 6 months
    const d = new Date()
    for (let i = 0; i < 6; i++) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` // YYYY-MM
        const name = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : 'fr-FR', { month: 'short' }).format(d)
        months[key] = { name, sortKey: key, revenue: 0, expenses: 0 }
        d.setMonth(d.getMonth() - 1)
    }

    invoices.forEach((inv: Invoice) => {
      const key = inv.date.substring(0, 7)
      if (months[key] && inv.status !== 'cancelled' && inv.status !== 'draft') {
        months[key].revenue += inv.total
      }
    })

    expenses.forEach((exp: Expense) => {
      const key = exp.date.substring(0, 7)
      if (months[key]) {
        months[key].expenses += exp.amount
      }
    })

    // Sort chronologically
    return Object.values(months).sort((a, b) => a.sortKey.localeCompare(b.sortKey))
  }, [invoices, expenses, lang])

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <PageHeader 
        title={t('nav.dashboard')} 
        subtitle={lang === 'ar' ? 'ملخص الأداء المالي لشركتك' : 'Aperçu de vos performances financières'}
      />

      {/* KPIs Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          label={lang === 'ar' ? 'المداخيل (هذا الشهر)' : 'Revenus (Ce mois)'}
          value={formatCurrency(currentMonthRevenue)}
          isLoading={isLoading}
        />
        <KPICard 
          label={lang === 'ar' ? 'المصروفات (هذا الشهر)' : 'Dépenses (Ce mois)'}
          value={formatCurrency(currentMonthExpensesTotal)}
          isLoading={isLoading}
        />
        <KPICard 
          label={lang === 'ar' ? 'الربح الصافي' : 'Bénéfice Net'}
          value={formatCurrency(currentNetProfit)}
          delta={{ value: 0, trend: currentNetProfit > 0 ? 'up' : currentNetProfit < 0 ? 'down' : 'neutral' }}
          isLoading={isLoading}
        />
        <KPICard 
          label={lang === 'ar' ? 'مستحقات غير مدفوعة' : 'Impayés'}
          value={formatCurrency(outstandingTotal)}
          delta={{ value: 0, trend: outstandingTotal > 0 ? 'down' : 'neutral' }}
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Column */}
        <div className="lg:col-span-2">
           <Card className="p-6 h-full flex flex-col">
             <h3 className="text-lg font-bold text-ink mb-6">
               {lang === 'ar' ? 'المداخيل والمصروفات (آخر 6 أشهر)' : 'Revenus vs Dépenses (6 derniers mois)'}
             </h3>
             <div className="flex-1 min-h-[300px] w-full" dir="ltr">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E3DE" />
                   <XAxis 
                     dataKey="name" 
                     axisLine={false} 
                     tickLine={false} 
                     tick={{ fill: '#8A8680', fontSize: 12 }} 
                     dy={10}
                   />
                   <YAxis 
                     axisLine={false} 
                     tickLine={false} 
                     tick={{ fill: '#8A8680', fontSize: 12 }}
                     tickFormatter={(val) => `${val / 1000}k`}
                   />
                   <RechartsTooltip 
                     cursor={{ fill: '#F9F8F6' }}
                     contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                     formatter={(value: number) => [formatCurrency(value), '']}
                   />
                   <Legend wrapperStyle={{ paddingTop: '20px' }} />
                   <Bar 
                     dataKey="revenue" 
                     name={lang === 'ar' ? 'مداخيل' : 'Revenus'} 
                     fill="#1B4FD8" 
                     radius={[4, 4, 0, 0]} 
                     barSize={30}
                   />
                   <Bar 
                     dataKey="expenses" 
                     name={lang === 'ar' ? 'مصروفات' : 'Dépenses'} 
                     fill="#B91C1C" 
                     radius={[4, 4, 0, 0]} 
                     barSize={30}
                   />
                 </BarChart>
               </ResponsiveContainer>
             </div>
           </Card>
        </div>

        {/* Recent Activity Column */}
        <div>
          <Card className="p-0 overflow-hidden h-full flex flex-col">
            <div className="p-6 border-b border-border flex justify-between items-center">
              <h3 className="text-lg font-bold text-ink">
                {lang === 'ar' ? 'أحدث الفواتير' : 'Factures récentes'}
              </h3>
              <Link to={ROUTES.invoices} className="text-sm font-medium text-accent hover:underline">
                {lang === 'ar' ? 'عرض الكل' : 'Voir tout'}
              </Link>
            </div>
            
            <div className="divide-y divide-border flex-1 overflow-y-auto">
              {isLoading ? (
                <div className="p-6 text-center text-muted">Loading...</div>
              ) : invoices.slice(0, 5).length === 0 ? (
                <div className="p-10 text-center text-muted text-sm space-y-3">
                  <p>{lang === 'ar' ? 'لا توجد فواتير بعد' : 'Aucune facture'}</p>
                </div>
              ) : (
                invoices.slice(0, 5).map(inv => (
                  <div 
                    key={inv.id} 
                    className="p-4 hover:bg-bg transition-colors cursor-pointer flex justify-between items-center"
                    onClick={() => navigate(ROUTES.invoiceDetail(inv.id))}
                  >
                    <div>
                      <p className="font-bold text-ink text-sm mb-1">{inv.client?.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted">
                        <span className="font-mono">{inv.number}</span>
                        <span>•</span>
                        <span>{formatDate(inv.date, lang)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-bold text-sm mb-1 ltr">{formatCurrency(inv.total)}</p>
                      <Badge status={inv.status} className="text-[10px] px-2 py-0.5" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
