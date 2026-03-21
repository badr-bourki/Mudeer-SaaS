import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search, Building2, Phone, Mail, FileText, Banknote } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Table } from '@/components/ui/Table'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { ClientForm } from '@/components/forms/ClientForm'
import { useClientsStore, useClients } from '@/store/clientsStore'
import type { Client } from '@/types'
import { ROUTES } from '@/router'

export default function ClientsPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  const navigate = useNavigate()
  
  const { searchQuery, setSearchQuery, openModal } = useClientsStore()
  const { data: clients = [], isLoading } = useClients(company?.id, searchQuery)

  const columns = [
    {
      header: lang === 'ar' ? 'الاسم' : 'Nom',
      accessor: (row: Client) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-accent-light text-accent flex items-center justify-center font-bold text-sm">
            {row.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-ink">{row.name}</p>
            {row.name_fr && <p className="text-xs text-muted">{row.name_fr}</p>}
          </div>
        </div>
      )
    },
    {
      header: 'ICE',
      className: 'font-mono text-sm text-muted',
      accessor: (row: Client) => row.ice || '-'
    },
    {
      header: lang === 'ar' ? 'الهاتف' : 'Téléphone',
      className: 'ltr text-left',
      accessor: (row: Client) => row.phone || '-'
    },
    {
      header: lang === 'ar' ? 'البريد الإلكتروني' : 'Email',
      className: 'ltr text-left text-sm text-muted',
      accessor: (row: Client) => row.email || '-'
    },
    {
      header: lang === 'ar' ? 'الحالة' : 'Statut',
      className: 'text-center',
      accessor: (row: Client) => (
        <Badge status={row.status} />
      )
    }
  ]

  return (
    <>
      <PageHeader 
        title={t('nav.clients')} 
        action={
          <Button onClick={() => openModal()} className="gap-2">
            <Plus className="w-5 h-5" />
            {lang === 'ar' ? 'إضافة عميل' : 'Nouveau client'}
          </Button>
        }
      />

      <div className="mb-6 max-w-md relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <Input 
          placeholder={t('misc.search')} 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pr-10"
        />
      </div>

      <div className="hidden md:block">
        <Table 
          columns={columns} 
          data={clients} 
          isLoading={isLoading}
          onRowClick={(row) => navigate(ROUTES.clientDetail(row.id))}
          emptyState={
            <EmptyState 
              iconNode={<Building2 className="w-16 h-16 opacity-50 mx-auto mb-4" />}
              title={lang === 'ar' ? 'لا يوجد عملاء' : 'Aucun client'}
              description={lang === 'ar' ? 'أضف أول عميل لإدارة الفواتير' : 'Ajoutez votre premier client'}
              action={
                <Button onClick={() => openModal()} variant="secondary" className="gap-2">
                  <Plus className="w-4 h-4" />
                  {lang === 'ar' ? 'إضافة عميل' : 'Nouveau client'}
                </Button>
              }
            />
          }
        />
      </div>

      {/* Mobile Grid View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse-soft">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-4" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </Card>
          ))
        ) : clients.length === 0 ? (
          <EmptyState 
            iconNode={<Building2 className="w-12 h-12 opacity-50 mx-auto mb-2" />}
            title={lang === 'ar' ? 'لا يوجد عملاء' : 'Aucun client'}
          />
        ) : (
          clients.map(client => (
            <Card 
              key={client.id} 
              className="p-4 cursor-pointer hover:border-accent transition-colors"
              onClick={() => navigate(ROUTES.clientDetail(client.id))}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent-light text-accent flex items-center justify-center font-bold text-sm">
                    {client.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-ink">{client.name}</h3>
                    {client.name_fr && <p className="text-xs text-muted">{client.name_fr}</p>}
                  </div>
                </div>
                <Badge status={client.status} />
              </div>
              <div className="space-y-2 text-sm text-muted">
                {client.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" /> <span dir="ltr">{client.phone}</span>
                  </div>
                )}
                {client.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" /> <span dir="ltr">{client.email}</span>
                  </div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      <ClientForm />
    </>
  )
}
