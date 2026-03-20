import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { Badge, invoiceStatusBadge } from '@/components/ui/Badge'
import { formatMAD } from '@/lib/utils'
import type { Invoice } from '@/types'

const MOCK_INVOICES: (Invoice & { client_name: string; total: number })[] = [
  {
    id: '1',
    company_id: 'c1',
    client_id: 'cl1',
    client_name: 'مؤسسة التقدم',
    number: 'FAC-2025-0042',
    status: 'paid',
    issue_date: '2025-02-01',
    due_date: '2025-02-28',
    items: [],
    total: 12500,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    company_id: 'c1',
    client_id: 'cl2',
    client_name: 'شركة الأفق',
    number: 'FAC-2025-0041',
    status: 'sent',
    issue_date: '2025-02-05',
    due_date: '2025-03-05',
    items: [],
    total: 8200,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    company_id: 'c1',
    client_id: 'cl3',
    client_name: 'مجموعة النجاح',
    number: 'FAC-2025-0040',
    status: 'overdue',
    issue_date: '2025-01-15',
    due_date: '2025-02-14',
    items: [],
    total: 31000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '4',
    company_id: 'c1',
    client_id: 'cl1',
    client_name: 'مؤسسة التقدم',
    number: 'FAC-2025-0039',
    status: 'draft',
    issue_date: '2025-02-18',
    due_date: '2025-03-18',
    items: [],
    total: 6000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

const FILTER_TABS = [
  { key: 'all', ar: 'الكل', fr: 'Tout' },
  { key: 'draft', ar: 'مسودة', fr: 'Brouillon' },
  { key: 'sent', ar: 'مرسلة', fr: 'Envoyées' },
  { key: 'paid', ar: 'مدفوعة', fr: 'Payées' },
  { key: 'overdue', ar: 'متأخرة', fr: 'En retard' },
]

export function InvoicesPage() {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const filtered = MOCK_INVOICES.filter(
    (inv) =>
      (filter === 'all' || inv.status === filter) &&
      (inv.client_name.includes(search) || inv.number.includes(search)),
  )

  return (
    <AppShell
      pageTitle="الفواتير"
      pageTitleFr="Factures"
      actions={
        <Link to="/invoices/new">
          <Button size="sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            فاتورة جديدة
          </Button>
        </Link>
      }
    >
      {/* Filter tabs */}
      <div
        style={{
          display: 'flex',
          gap: '4px',
          marginBottom: '20px',
          background: 'var(--border)',
          padding: '3px',
          borderRadius: '10px',
          width: 'fit-content',
        }}
      >
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              border: 'none',
              background: filter === tab.key ? 'var(--surface)' : 'transparent',
              color: filter === tab.key ? 'var(--ink)' : 'var(--muted)',
              fontFamily: 'inherit',
              fontSize: '13px',
              fontWeight: filter === tab.key ? 600 : 400,
              cursor: 'pointer',
              transition: 'all 150ms ease',
              boxShadow: filter === tab.key ? 'var(--shadow-sm)' : 'none',
            }}
          >
            {tab.ar} <span style={{ opacity: 0.6, fontSize: '11px' }}>{tab.fr}</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ marginBottom: '16px' }}>
        <input
          className="form-input"
          placeholder="بحث برقم الفاتورة أو العميل..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: '340px' }}
        />
      </div>

      {/* Table */}
      <div className="surface" style={{ overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
            <p style={{ fontSize: '16px', fontWeight: 600 }}>لا توجد فواتير</p>
            <p style={{ fontSize: '14px' }}>Aucune facture trouvée</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم الفاتورة / N°</th>
                <th>العميل / Client</th>
                <th>تاريخ الإصدار / Date</th>
                <th>الاستحقاق / Échéance</th>
                <th>المبلغ / Montant</th>
                <th>الحالة / Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => {
                const badge = invoiceStatusBadge(inv.status)
                return (
                  <tr key={inv.id}>
                    <td>
                      <span
                        className="mono"
                        style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent)' }}
                      >
                        {inv.number}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{inv.client_name}</td>
                    <td className="mono" style={{ fontSize: '13px', color: 'var(--muted)' }}>
                      {inv.issue_date}
                    </td>
                    <td className="mono" style={{ fontSize: '13px', color: 'var(--muted)' }}>
                      {inv.due_date}
                    </td>
                    <td>
                      <span className="mono" style={{ fontWeight: 600 }}>
                        {formatMAD(inv.total)}
                      </span>
                    </td>
                    <td>
                      <Badge variant={badge.variant}>
                        {badge.label} / {badge.labelFr}
                      </Badge>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        <Link to={`/invoices/${inv.id}`}>
                          <Button variant="ghost" size="icon" title="عرض">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                              <path d="M2 12S5 5 12 5s10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>
                            </svg>
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </AppShell>
  )
}
