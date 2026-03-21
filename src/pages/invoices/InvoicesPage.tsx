import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, FileText, Download, Edit2, CheckCircle2, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { ROUTES } from '@/router'

import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Table } from '@/components/ui/Table'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { KPICard } from '@/components/ui/KPICard'
import { useInvoicesStore, useInvoices, useUpdateInvoiceStatus } from '@/store/invoicesStore'
import type { Invoice, Client } from '@/types'

export default function InvoicesPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  const navigate = useNavigate()
  
  const { searchQuery, setSearchQuery, statusFilter, setStatusFilter, dateFilter, setDateFilter } = useInvoicesStore()
  
  const { data: invoices = [], isLoading } = useInvoices(company?.id, searchQuery, statusFilter)
  const updateStatus = useUpdateInvoiceStatus()

  // Simplified KPI calculation (for demo purposes)
  const currentMonthTotal = invoices
    .filter(inv => inv.status !== 'cancelled' && inv.status !== 'draft')
    .reduce((sum, inv) => sum + inv.total, 0)

  const overdueTotal = invoices
    .filter(inv => inv.status === 'late')
    .reduce((sum, inv) => sum + inv.total, 0)

  const handleStatusChange = async (id: string, e: React.MouseEvent, currentStatus: string) => {
    e.stopPropagation()
    if (!company) return
    const newStatus = currentStatus === 'draft' ? 'sent' : currentStatus === 'sent' ? 'paid' : 'draft'
    await updateStatus.mutateAsync({ id, status: newStatus, companyId: company.id })
  }

  const columns = [
    {
      header: lang === 'ar' ? 'رقم' : 'Numéro',
      className: 'font-mono text-ink font-bold',
      accessor: (row: Invoice & { client: Client }) => row.number
    },
    {
      header: lang === 'ar' ? 'العميل' : 'Client',
      accessor: (row: Invoice & { client: Client }) => (
        <div>
          <p className="font-bold text-ink">{row.client?.name || '-'}</p>
        </div>
      )
    },
    {
      header: lang === 'ar' ? 'التاريخ' : 'Date',
      className: 'text-muted text-sm',
      accessor: (row: Invoice & { client: Client }) => formatDate(row.date, lang)
    },
    {
      header: lang === 'ar' ? 'المبلغ (TTC)' : 'Montant (TTC)',
      className: 'text-left ltr font-mono font-bold',
      accessor: (row: Invoice & { client: Client }) => formatCurrency(row.total)
    },
    {
      header: lang === 'ar' ? 'الحالة' : 'Statut',
      className: 'text-center',
      accessor: (row: Invoice & { client: Client }) => (
        <Badge status={row.status} />
      )
    },
    {
      header: lang === 'ar' ? 'الإجراءات' : 'Actions',
      className: 'w-[140px] text-center',
      accessor: (row: Invoice & { client: Client }) => (
        <div className="flex items-center justify-center gap-2">
          {row.status !== 'paid' && row.status !== 'cancelled' && (
            <button 
              onClick={(e) => handleStatusChange(row.id, e, row.status)}
              className="p-1.5 text-muted hover:text-success bg-bg hover:bg-success/10 rounded transition-colors"
              title={lang === 'ar' ? 'تحديث الحالة' : 'Mettre à jour'}
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
          <button 
            onClick={(e) => { e.stopPropagation(); navigate(ROUTES.invoiceEdit(row.id)) }}
            className="p-1.5 text-muted hover:text-accent bg-bg hover:bg-accent-light rounded transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); /* PDF download hook later */ }}
            className="p-1.5 text-muted hover:text-ink bg-bg hover:bg-border rounded transition-colors"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ]

  return (
    <>
      <PageHeader 
        title={t('nav.invoices')} 
        action={
          <Button onClick={() => navigate(ROUTES.invoiceNew)} className="gap-2">
            <Plus className="w-5 h-5" />
            {t('invoices.newBtn', { defaultValue: 'فاتورة جديدة' })}
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <KPICard 
          label={lang === 'ar' ? 'إجمالي فواتير الشهر' : 'Total du mois'}
          value={formatCurrency(currentMonthTotal)} 
          isLoading={isLoading}
        />
        <KPICard 
          label={lang === 'ar' ? 'متأخرات غير مدفوعة' : 'Impayés en retard'}
          value={formatCurrency(overdueTotal)} 
          delta={{ value: 0, trend: overdueTotal > 0 ? 'down' : 'neutral' }}
          isLoading={isLoading}
        />
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <Input 
            placeholder={t('misc.search')} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10"
          />
        </div>
        <div className="w-full md:w-48">
          <Select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">{lang === 'ar' ? 'جميع الحالات' : 'Tous les statuts'}</option>
            <option value="draft">{lang === 'ar' ? 'مسودة' : 'Brouillon'}</option>
            <option value="sent">{lang === 'ar' ? 'مرسلة' : 'Envoyée'}</option>
            <option value="paid">{lang === 'ar' ? 'مدفوعة' : 'Payée'}</option>
            <option value="late">{lang === 'ar' ? 'متأخرة' : 'En retard'}</option>
          </Select>
        </div>
        <div className="w-full md:w-48">
          <Select 
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          >
            <option value="all">{lang === 'ar' ? 'كل الأوقات' : 'Toutes les dates'}</option>
            <option value="this_month">{lang === 'ar' ? 'هذا الشهر' : 'Ce mois'}</option>
            <option value="last_month">{lang === 'ar' ? 'الشهر الماضي' : 'Mois dernier'}</option>
          </Select>
        </div>
      </div>

      <Table 
        columns={columns} 
        data={invoices} 
        isLoading={isLoading}
        onRowClick={(row) => navigate(ROUTES.invoiceDetail(row.id))}
        emptyState={
          <EmptyState 
            iconNode={<FileText className="w-16 h-16 opacity-50 mx-auto mb-4" />}
            title={lang === 'ar' ? 'لا توجد فواتير' : 'Aucune facture'}
            description={lang === 'ar' ? 'ابدأ في إنشاء فاتورتك الأولى بكل سهولة' : 'Créez votre première facture facilement'}
            action={
              <Button onClick={() => navigate(ROUTES.invoiceNew)} variant="secondary" className="gap-2">
                <Plus className="w-4 h-4" />
                {t('invoices.newBtn', { defaultValue: 'فاتورة جديدة' })}
              </Button>
            }
          />
        }
      />
    </>
  )
}
