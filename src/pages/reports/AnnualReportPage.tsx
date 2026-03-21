import { useState } from 'react'
import { FileText, Download } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { formatCurrency } from '@/lib/formatters'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'
import { Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend 
} from 'recharts'

const COLORS = ['#1B4FD8', '#15803D', '#B45309', '#B91C1C', '#8A8680', '#C9C6BE']

export default function AnnualReportPage() {
  const { i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  
  const [year, setYear] = useState(new Date().getFullYear().toString())

  const { data: invoices = [], isLoading: loadInv } = useQuery({
    queryKey: ['annual_invoices', company?.id, year],
    queryFn: async () => {
      if (!company) return []
      const { data, error } = await supabase
        .from('invoices')
        .select('subtotal, total, status') // subtotal = HT, total = TTC
        .eq('company_id', company.id)
        .gte('date', `${year}-01-01`)
        .lte('date', `${year}-12-31`)
        .in('status', ['paid']) // usually realized revenue
      if (error) throw error
      return data
    },
    enabled: !!company
  })

  // We fetch expenses to aggregate them by category
  const { data: expenses = [], isLoading: loadExp } = useQuery({
    queryKey: ['annual_expenses', company?.id, year],
    queryFn: async () => {
      if (!company) return []
      const { data, error } = await supabase
        .from('expenses')
        .select('amount, category')
        .eq('company_id', company.id)
        .gte('date', `${year}-01-01`)
        .lte('date', `${year}-12-31`)
      if (error) throw error
      return data
    },
    enabled: !!company
  })

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const isLoading = loadInv || loadExp

  const revenueHT = invoices.reduce((sum, inv) => sum + (inv.subtotal || 0), 0)
  // const revenueTTC = invoices.reduce((sum, inv) => sum + (inv.total || 0), 0)
  const expensesTotal = expenses.reduce((sum, exp) => sum + exp.amount, 0)
  const netProfit = revenueHT - expensesTotal

  // Aggregate expenses by category for the Pie Chart
  const expenseMap: Record<string, number> = {}
  expenses.forEach(exp => {
    expenseMap[exp.category] = (expenseMap[exp.category] || 0) + exp.amount
  })
  
  const pieData = Object.entries(expenseMap)
    .map(([name, value]) => ({ 
      name: lang === 'ar' ? name : name, // For real i18n, map category keys to translations
      value 
    }))
    .sort((a, b) => b.value - a.value)

  return (
    <div className="max-w-5xl mx-auto animate-fade-in pb-12">
      <PageHeader 
        title={lang === 'ar' ? 'التقرير السنوي (Bilan)' : 'Bilan Annuel'}
        subtitle={lang === 'ar' ? 'ملخص الأداء المالي للعام' : 'Résumé des performances financières de l\'année'}
        action={
          <Button variant="secondary" onClick={() => window.print()} className="gap-2">
            <Download className="w-4 h-4" />
            {lang === 'ar' ? 'طباعة التقرير' : 'Imprimer'}
          </Button>
        }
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="p-6 border-t-4 border-t-accent">
           <p className="text-sm font-bold text-ink mb-1">{lang === 'ar' ? 'رقم المعاملات (Chiffre d\'Affaires)' : 'Chiffre d\'Affaires (HT)'}</p>
           <p className="text-3xl font-mono font-bold text-accent ltr mt-2">{formatCurrency(revenueHT)}</p>
           <p className="text-xs text-muted mt-2">{lang === 'ar' ? 'إجمالي الفواتير المدفوعة (HT)' : 'Total factures payées (HT)'}</p>
        </Card>

        <Card className="p-6 border-t-4 border-t-danger">
           <p className="text-sm font-bold text-ink mb-1">{lang === 'ar' ? 'إجمالي المصروفات (Charges)' : 'Total des Charges'}</p>
           <p className="text-3xl font-mono font-bold text-danger ltr mt-2">{formatCurrency(expensesTotal)}</p>
           <p className="text-xs text-muted mt-2">{lang === 'ar' ? 'جميع المصاريف المسجلة' : 'Toutes dépenses confondues'}</p>
        </Card>

        <Card className="p-6 border-t-4 border-t-success bg-success/5 border border-success/20">
           <p className="text-sm font-bold text-ink mb-1">{lang === 'ar' ? 'النتيجة الصافية (Bénéfice Net)' : 'Bénéfice Net'}</p>
           <p className="text-3xl font-mono font-bold text-success ltr mt-2">{formatCurrency(netProfit)}</p>
           <p className="text-xs text-muted mt-2">{lang === 'ar' ? 'بعد خصم المصاريف من الدخل' : 'CA HT - Charges'}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Breakdown Table */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-ink border-b border-border pb-4 mb-4">
            {lang === 'ar' ? 'تفصيل المصروفات' : 'Détail des Charges'}
          </h3>
          
          {pieData.length === 0 ? (
            <div className="text-center text-muted py-8 text-sm">
              <FileText className="w-8 h-8 opacity-30 mx-auto mb-2" />
              {lang === 'ar' ? 'لا توجد مصروفات مسجلة' : 'Aucune dépense enregistrée'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted pb-2">
                    <th className="text-start pb-3 font-medium">{lang === 'ar' ? 'التصنيف' : 'Catégorie'}</th>
                    <th className="text-end pb-3 font-medium">{lang === 'ar' ? 'المبلغ (MAD)' : 'Montant'}</th>
                    <th className="text-center pb-3 font-medium">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {pieData.map((exp, idx) => (
                    <tr key={idx}>
                      <td className="py-3 capitalize font-bold text-ink">{exp.name.replace('_', ' ')}</td>
                      <td className="py-3 text-end font-mono ltr">{formatCurrency(exp.value)}</td>
                      <td className="py-3 text-center text-muted text-xs">
                        {((exp.value / expensesTotal) * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-bg">
                    <td className="py-3 font-bold text-ink px-2">{lang === 'ar' ? 'المجموع' : 'Total'}</td>
                    <td className="py-3 text-end font-mono font-bold ltr text-danger px-2">{formatCurrency(expensesTotal)}</td>
                    <td className="py-3 text-center text-muted text-xs">100%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Visual Chart */}
        <Card className="p-6 flex flex-col">
          <h3 className="text-lg font-bold text-ink mb-6">
            {lang === 'ar' ? 'التوزيع النسبي للمصروفات' : 'Répartition des charges'}
          </h3>
          <div className="flex-1 min-h-[300px] w-full relative" dir="ltr">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <RechartsTooltip 
                    formatter={(val: number) => formatCurrency(val)} 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
               <div className="absolute inset-0 flex items-center justify-center text-sm text-muted">
                 {lang === 'ar' ? 'لا توجد بيانات' : 'Pas de données'}
               </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
