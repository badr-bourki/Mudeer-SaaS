import { useState } from 'react'
import { FileBarChart, ArrowDown, ArrowUp } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { formatCurrency } from '@/lib/formatters'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

import { PageHeader } from '@/components/ui/PageHeader'
import { KPICard } from '@/components/ui/KPICard'
import { Card } from '@/components/ui/Card'
import { Select } from '@/components/ui/Input'

export default function TVAReportPage() {
  const { i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  
  const [year, setYear] = useState(new Date().getFullYear().toString())
  const [quarter, setQuarter] = useState('1') // 1, 2, 3, 4

  const { data: invoices = [], isLoading: loadInv } = useQuery({
    queryKey: ['tva_invoices', company?.id, year, quarter],
    queryFn: async () => {
      if (!company) return []
      const startMonth = (parseInt(quarter) - 1) * 3 + 1
      const startDate = `${year}-${String(startMonth).padStart(2, '0')}-01`
      const endDate = new Date(parseInt(year), startMonth + 2, 0).toISOString().split('T')[0]

      const { data, error } = await supabase
        .from('invoices')
        .select('total, tva_amount, status, date')
        .eq('company_id', company.id)
        .gte('date', startDate)
        .lte('date', endDate)
        // Usually TVA is due on collected invoices (Paid), but rules vary. We'll use all non-draft/cancelled.
        .in('status', ['sent', 'paid', 'late', 'overdue'])
        
      if (error) throw error
      return data
    },
    enabled: !!company
  })

  // Mocking deductible TVA from expenses (assuming a flat rate of 20% on all expenses for the demo)
  const { data: expenses = [], isLoading: loadExp } = useQuery({
    queryKey: ['tva_expenses', company?.id, year, quarter],
    queryFn: async () => {
      if (!company) return []
      const startMonth = (parseInt(quarter) - 1) * 3 + 1
      const startDate = `${year}-${String(startMonth).padStart(2, '0')}-01`
      const endDate = new Date(parseInt(year), startMonth + 2, 0).toISOString().split('T')[0]

      const { data, error } = await supabase
        .from('expenses')
        .select('amount, date')
        .eq('company_id', company.id)
        .gte('date', startDate)
        .lte('date', endDate)
        
      if (error) throw error
      return data
    },
    enabled: !!company
  })

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const isLoading = loadInv || loadExp

  const tvaCollected = invoices.reduce((sum, inv) => sum + (inv.tva_amount || 0), 0)
  
  // Approximate deductible TVA: (expense * 0.2) / 1.2
  // For a real app, expenses need a TVA rate field.
  const tvaDeductible = expenses.reduce((sum, exp) => sum + ((exp.amount * 0.2) / 1.2), 0) 
  
  const tvaDue = tvaCollected - tvaDeductible

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-12">
      <PageHeader 
        title={lang === 'ar' ? 'تصريح الضريبة على القيمة المضافة (TVA)' : 'Déclaration de TVA'}
        subtitle={lang === 'ar' ? 'حساب مبدئي للضريبة المستحقة للدولة' : 'Calcul estimatif de la TVA due'}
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
        <div className="w-48">
          <Select value={quarter} onChange={e => setQuarter(e.target.value)}>
            <option value="1">{lang === 'ar' ? 'الربع الأول (T1)' : '1er Trimestre (T1)'}</option>
            <option value="2">{lang === 'ar' ? 'الربع الثاني (T2)' : '2ème Trimestre (T2)'}</option>
            <option value="3">{lang === 'ar' ? 'الربع الثالث (T3)' : '3ème Trimestre (T3)'}</option>
            <option value="4">{lang === 'ar' ? 'الربع الرابع (T4)' : '4ème Trimestre (T4)'}</option>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="p-6 border-l-4 border-l-success">
          <div className="flex items-center gap-3 mb-2 text-muted">
            <ArrowDown className="w-5 h-5 text-success" />
            <h3 className="font-bold">{lang === 'ar' ? 'TVA محصلة (Facturée)' : 'TVA Collectée'}</h3>
          </div>
          <p className="text-3xl font-mono font-bold text-ink ltr text-left">
            {formatCurrency(tvaCollected)}
          </p>
          <p className="text-xs text-muted mt-2">
            {lang === 'ar' ? 'من الفواتير الصادرة للعملاء' : 'Issue des factures clients'}
          </p>
        </Card>

        <Card className="p-6 border-l-4 border-l-warning">
          <div className="flex items-center gap-3 mb-2 text-muted">
            <ArrowUp className="w-5 h-5 text-warning" />
            <h3 className="font-bold">{lang === 'ar' ? 'TVA قابلة للخصم' : 'TVA Récupérable'}</h3>
          </div>
          <p className="text-3xl font-mono font-bold text-ink ltr text-left">
            {formatCurrency(tvaDeductible)}
          </p>
          <p className="text-xs text-muted mt-2">
            {lang === 'ar' ? 'محتسبة من المصروفات المسجلة' : 'Issue des dépenses enregistrées'}
          </p>
        </Card>
      </div>

      <Card className="p-8 bg-accent-light/30 border-accent/20 text-center">
        <FileBarChart className="w-12 h-12 text-accent mx-auto mb-4 opacity-80" />
        <h2 className="text-xl font-bold text-ink mb-2">
          {lang === 'ar' ? 'الضريبة المستحقة للدفع' : 'TVA à Payer'}
        </h2>
        <p className="text-4xl font-mono font-bold text-accent ltr mt-4 mb-2">
          {formatCurrency(Math.max(0, tvaDue))}
        </p>
        {tvaDue < 0 && (
          <p className="text-sm font-bold text-success">
            {lang === 'ar' ? 'رصيد ضريبي مدين (Crédit de TVA)' : 'Crédit de TVA'} : {formatCurrency(Math.abs(tvaDue))}
          </p>
        )}
        <p className="text-sm text-muted mt-4 max-w-lg mx-auto leading-relaxed">
          {lang === 'ar' 
            ? 'هذه الأرقام تقريبية وتعتمد على دقة إدخال الفواتير والمصروفات. يرجى استشارة محاسبك المعتمد قبل تقديم التصريح.' 
            : 'Ces chiffres sont estimatifs. Veuillez consulter votre comptable avant toute déclaration.'}
        </p>
      </Card>
    </div>
  )
}
