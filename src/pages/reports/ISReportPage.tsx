import { useState } from 'react'
import { Calculator } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { formatCurrency } from '@/lib/formatters'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'
import { Select } from '@/components/ui/Input'

export default function ISReportPage() {
  const { i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  
  const [year, setYear] = useState(new Date().getFullYear().toString())

  const { data: invoices = [] } = useQuery({
    queryKey: ['is_invoices', company?.id, year],
    queryFn: async () => {
      if (!company) return []
      const { data, error } = await supabase
        .from('invoices')
        .select('subtotal, status') // IS uses HT (subtotal)
        .eq('company_id', company.id)
        .gte('date', `${year}-01-01`)
        .lte('date', `${year}-12-31`)
        .in('status', ['paid'])
      if (error) throw error
      return data
    },
    enabled: !!company
  })

  const { data: expenses = [] } = useQuery({
    queryKey: ['is_expenses', company?.id, year],
    queryFn: async () => {
      if (!company) return []
      const { data, error } = await supabase
        .from('expenses')
        .select('amount') // amount should logically be HT, we assume it is for IS calculation here
        .eq('company_id', company.id)
        .gte('date', `${year}-01-01`)
        .lte('date', `${year}-12-31`)
      if (error) throw error
      return data
    },
    enabled: !!company
  })

  const revenueHT = invoices.reduce((sum, inv) => sum + (inv.subtotal || 0), 0)
  const expensesTotal = expenses.reduce((sum, exp) => sum + exp.amount, 0)
  const netProfit = revenueHT - expensesTotal

  // Moroccan IS Scale (2024 simplified for standard companies):
  // 10% <= 300K, 20% <= 1M, 31% > 1M
  let baseIS = 0
  let isRate = 0
  if (netProfit > 0) {
    if (netProfit <= 300000) {
      isRate = 10
      baseIS = netProfit * 0.10
    } else if (netProfit <= 1000000) {
      isRate = 20
      baseIS = netProfit * 0.20 - 30000 // Deduct sum
    } else {
      isRate = 31
      baseIS = netProfit * 0.31 - 140000 // Deduct sum
    }
  }

  // Minimum cotisation (CM) is usually 0.25% of turnover (CA) - simplified
  const cmAmount = revenueHT * 0.0025
  const finalIS = Math.max(baseIS, cmAmount, 3000) // Minimum legal is 3000 MAD

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-12">
      <PageHeader 
        title={lang === 'ar' ? 'الضريبة على الشركات (IS)' : 'Impôt sur les Sociétés (IS)'}
        subtitle={lang === 'ar' ? 'تقدير الضريبة السنوية' : 'Estimation de l\'impôt annuel'}
      />

      <div className="flex gap-4 mb-8">
        <div className="w-32">
          <Select value={year} onChange={e => setYear(e.target.value)}>
            {[...Array(5)].map((_, i) => {
              const y = (new Date().getFullYear() - i).toString()
              return <option key={y} value={y}>{y}</option>
            })}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <p className="text-sm text-muted mb-1">{lang === 'ar' ? 'إجمالي الدخل (HT)' : 'Chiffre d\'affaires (HT)'}</p>
          <p className="text-2xl font-mono font-bold text-ink ltr text-left">{formatCurrency(revenueHT)}</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-muted mb-1">{lang === 'ar' ? 'إجمالي المصاريف' : 'Total Charges'}</p>
          <p className="text-2xl font-mono font-bold text-ink ltr text-left">{formatCurrency(expensesTotal)}</p>
        </Card>
      </div>

      <Card className="p-8">
        <h3 className="text-lg font-bold text-ink border-b border-border pb-4 mb-6">
          {lang === 'ar' ? 'النتيجة الضريبية (Résultat Fiscal)' : 'Résultat Fiscal'}
        </h3>
        
        <div className="space-y-4 font-mono text-sm max-w-md mx-auto">
          <div className="flex justify-between items-center bg-bg p-3 rounded">
            <span className="font-sans text-muted">{lang === 'ar' ? 'الربح الصافي' : 'Bénéfice Net'}</span>
            <span className="font-bold">{formatCurrency(netProfit)}</span>
          </div>
          
          <div className="flex justify-between items-center p-3 border-b border-border">
            <span className="font-sans text-muted">{lang === 'ar' ? 'حساب الضريبة (IS)' : `IS Calculé (${isRate}%)`}</span>
            <span>{formatCurrency(baseIS)}</span>
          </div>

          <div className="flex justify-between items-center p-3 border-b border-border">
            <span className="font-sans text-muted">{lang === 'ar' ? 'الحد الأدنى للمساهمة (CM)' : 'Cotisation Minimale (0.25%)'}</span>
            <span>{formatCurrency(cmAmount)}</span>
          </div>

          <div className="flex justify-between items-center p-4 bg-accent-light/30 text-accent font-bold rounded-md mt-4">
            <span className="font-sans flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              {lang === 'ar' ? 'الضريبة المستحقة للدفع' : 'Impôt à Payer'}
            </span>
            <span className="text-xl">{formatCurrency(finalIS)}</span>
          </div>
        </div>

        <p className="text-xs text-muted mt-8 text-center">
          {lang === 'ar'
            ? 'تستند هذه التقديرات إلى قانون المالية المغربي لعام 2024. التقدير للأغراض التوجيهية فقط.'
            : 'Ces estimations sont basées sur la Loi de Finances 2024 (Maroc). A titre indicatif uniquement.'}
        </p>
      </Card>
    </div>
  )
}
