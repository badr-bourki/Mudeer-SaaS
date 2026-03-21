import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Building2, Phone, Mail, MapPin, ArrowRight, ArrowLeft, FileText, PenTool } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { ROUTES } from '@/router'
import { formatCurrency } from '@/lib/formatters'

import { PageHeader } from '@/components/ui/PageHeader'
import { KPICard } from '@/components/ui/KPICard'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useClientsStore, useDeleteClient } from '@/store/clientsStore'
import { ClientForm } from '@/components/forms/ClientForm'
import type { Client } from '@/types'

export default function ClientProfilePage() {
  const { id } = useParams()
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  
  const { openModal } = useClientsStore()
  const deleteClient = useDeleteClient()

  const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'quotes'>('overview')

  const { data: client, isLoading } = useQuery({
    queryKey: ['client', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id!)
        .single()
      if (error) throw error
      return data as Client
    },
    enabled: !!id
  })

  if (isLoading) {
    return <div className="p-8"><div className="w-12 h-12 rounded-full border-4 border-accent border-t-transparent animate-spin mx-auto"></div></div>
  }

  if (!client) {
    return <div className="p-8 text-center text-danger font-bold">Client not found</div>
  }

  // KPIs Mock Data (until Invoices module is linked)
  const totalInvoiced = 45500
  const totalOutstanding = 12000

  return (
    <>
      <div className="mb-6">
        <Link to={ROUTES.clients} className="text-sm font-medium text-muted hover:text-ink flex items-center gap-2 w-max">
          {lang === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          {lang === 'ar' ? 'العودة للعملاء' : 'Retour aux clients'}
        </Link>
      </div>

      <PageHeader 
        title={client.name} 
        subtitle={client.name_fr || '...'}
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => openModal(client)} className="gap-2">
              <PenTool className="w-4 h-4" />
              {t('btn.edit')}
            </Button>
          </div>
        }
      />

      {/* Fast Info Bar */}
      <div className="flex flex-wrap items-center gap-6 mb-8 text-sm text-ink">
        <Badge status={client.status} className="text-sm px-3 py-1" />
        
        {client.ice && (
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-muted" /> <span className="font-mono text-muted">ICE:</span> <span className="font-mono font-medium">{client.ice}</span>
          </div>
        )}
        {client.phone && (
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-muted" /> <span dir="ltr" className="font-mono font-medium">{client.phone}</span>
          </div>
        )}
        {client.email && (
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-muted" /> <span dir="ltr" className="font-medium">{client.email}</span>
          </div>
        )}
        {client.city && (
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-muted" /> <span className="font-medium">{client.city}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-border mb-6">
        {['overview', 'invoices', 'quotes'].map(tab => (
          <button
            key={tab}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === tab ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-ink'
            }`}
            onClick={() => setActiveTab(tab as any)}
          >
            {tab === 'overview' && (lang === 'ar' ? 'نظرة عامة' : 'Aperçu')}
            {tab === 'invoices' && (lang === 'ar' ? 'الفواتير' : 'Factures')}
            {tab === 'quotes' && (lang === 'ar' ? 'عروض الأسعار' : 'Devis')}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <KPICard 
              label={lang === 'ar' ? 'إجمالي المفوتر' : 'Total facturé'} 
              value={formatCurrency(totalInvoiced)}
              subLabel="MAD TTC"
            />
            <KPICard 
              label={lang === 'ar' ? 'المستحقات غير المدفوعة' : 'Impayés'} 
              value={formatCurrency(totalOutstanding)}
              subLabel="MAD TTC"
              delta={{ value: 0, trend: totalOutstanding > 0 ? 'down' : 'neutral' }}
            />
          </div>

          {(client.address || client.notes) && (
             <Card>
               {client.address && (
                 <div className="mb-4">
                   <h4 className="text-sm font-bold text-ink mb-1">{lang === 'ar' ? 'العنوان الكامل' : 'Adresse complète'}</h4>
                   <p className="text-sm text-muted">{client.address}</p>
                 </div>
               )}
               {client.notes && (
                 <div>
                   <h4 className="text-sm font-bold text-ink mb-1">{lang === 'ar' ? 'ملاحظات' : 'Notes'}</h4>
                   <p className="text-sm text-muted whitespace-pre-line">{client.notes}</p>
                 </div>
               )}
             </Card>
          )}
        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="animate-fade-in text-center py-12 text-muted text-sm border border-dashed border-border rounded-[var(--radius-lg)]">
          <FileText className="w-12 h-12 opacity-50 mx-auto mb-3" />
          {lang === 'ar' ? 'لا توجد فواتير مسجلة لهذا العميل' : 'Aucune facture pour ce client'}
        </div>
      )}

      {activeTab === 'quotes' && (
        <div className="animate-fade-in text-center py-12 text-muted text-sm border border-dashed border-border rounded-[var(--radius-lg)]">
          <FileText className="w-12 h-12 opacity-50 mx-auto mb-3" />
          {lang === 'ar' ? 'لا توجد عروض أسعار مسجلة لهذا العميل' : 'Aucun devis pour ce client'}
        </div>
      )}

      {/* Re-using ClientForm Modal */}
      <ClientForm />
    </>
  )
}
