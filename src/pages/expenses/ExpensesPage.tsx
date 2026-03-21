import React from 'react'
import { Plus, Receipt, Edit2, Trash2, Repeat } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { formatCurrency, formatDate } from '@/lib/formatters'

import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Input'
import { Table } from '@/components/ui/Table'
import { EmptyState } from '@/components/ui/EmptyState'
import { KPICard } from '@/components/ui/KPICard'
import { Badge } from '@/components/ui/Badge'
import { ExpenseForm } from '@/components/forms/ExpenseForm'
import { useExpensesStore, useExpenses, useDeleteExpense } from '@/store/expensesStore'
import type { Expense } from '@/types'

export default function ExpensesPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  
  const { monthFilter, setMonthFilter, openModal } = useExpensesStore()
  const { data: expenses = [], isLoading } = useExpenses(company?.id, monthFilter)
  const deleteExpense = useDeleteExpense()

  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0)

  const generateMonthOptions = () => {
    const opts = []
    const d = new Date()
    for (let i = 0; i < 12; i++) {
        const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        const label = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : 'fr-FR', { month: 'long', year: 'numeric' }).format(d)
        opts.push({ value, label })
        d.setMonth(d.getMonth() - 1)
    }
    return opts
  }
  const monthOptions = generateMonthOptions()

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!company) return
    const msg = lang === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Êtes-vous sûr de vouloir supprimer ?'
    if (confirm(msg)) {
      await deleteExpense.mutateAsync({ id, companyId: company.id })
    }
  }

  const columns = [
    {
      header: lang === 'ar' ? 'التاريخ' : 'Date',
      className: 'text-muted text-sm',
      accessor: (row: Expense) => formatDate(row.date, lang)
    },
    {
      header: lang === 'ar' ? 'الوصف' : 'Description',
      accessor: (row: Expense) => (
        <p className="font-bold text-ink">{row.description}</p>
      )
    },
    {
      header: lang === 'ar' ? 'التصنيف' : 'Catégorie',
      accessor: (row: Expense) => (
        <Badge variant="gray" className="capitalize">{row.category.replace('_', ' ')}</Badge>
      )
    },
    {
      header: lang === 'ar' ? 'المبلغ' : 'Montant',
      className: 'text-left font-mono font-bold ltr',
      accessor: (row: Expense) => formatCurrency(row.amount)
    },
    {
      header: lang === 'ar' ? 'استمرار' : 'Réc.',
      className: 'text-center',
      accessor: (row: Expense) => row.is_recurring ? (
         <Repeat className="w-4 h-4 text-accent mx-auto" />
      ) : '-'
    },
    {
      header: lang === 'ar' ? 'الإجراءات' : 'Actions',
      className: 'w-[100px] text-center',
      accessor: (row: Expense) => (
        <div className="flex items-center justify-center gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); openModal(row) }}
            className="p-1.5 text-muted hover:text-accent bg-bg hover:bg-accent-light rounded transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button 
            onClick={(e) => handleDelete(row.id, e)}
            className="p-1.5 text-muted hover:text-danger bg-bg hover:bg-danger/10 rounded transition-colors"
            disabled={deleteExpense.isPending}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ]

  return (
    <>
      <PageHeader 
        title={t('nav.expenses')} 
        action={
          <Button onClick={() => openModal()} className="gap-2">
            <Plus className="w-5 h-5" />
            {lang === 'ar' ? 'إضافة مصروف' : 'Nouvelle dépense'}
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <KPICard 
          label={lang === 'ar' ? 'إجمالي المصروفات للفترة' : 'Total des dépenses (Période)'}
          value={formatCurrency(totalAmount)} 
          isLoading={isLoading}
        />
        <div className="flex items-end pb-1 max-w-sm">
           <Select 
            label={lang === 'ar' ? 'تصفية بالشهر' : 'Filtrer par mois'}
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="w-full"
          >
            <option value="all">{lang === 'ar' ? 'كل الأوقات' : 'Toutes les dates'}</option>
            {monthOptions.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </Select>
        </div>
      </div>

      <Table 
        columns={columns} 
        data={expenses} 
        isLoading={isLoading}
        onRowClick={(row) => openModal(row)}
        emptyState={
          <EmptyState 
            iconNode={<Receipt className="w-16 h-16 opacity-50 mx-auto mb-4" />}
            title={lang === 'ar' ? 'لا توجد مصروفات' : 'Aucune dépense'}
            description={lang === 'ar' ? 'سجل مصاريفك لتتبع أرباحك الصافية بدقة' : 'Enregistrez vos achats pour un suivi précis'}
            action={
              <Button onClick={() => openModal()} variant="secondary" className="gap-2">
                <Plus className="w-4 h-4" />
                {lang === 'ar' ? 'إضافة مصروف' : 'Nouvelle dépense'}
              </Button>
            }
          />
        }
      />

      <ExpenseForm />
    </>
  )
}
