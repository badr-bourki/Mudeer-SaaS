import { useState } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { Badge, quoteStatusBadge } from '@/components/ui/Badge'
import { formatMAD } from '@/lib/utils'
import type { Quote } from '@/types'

const MOCK_QUOTES: (Quote & { client_name: string; total: number })[] = [
  {
    id: '1',
    company_id: 'c1',
    client_id: 'cl1',
    client_name: 'مؤسسة التقدم',
    number: 'DEV-2025-0007',
    status: 'accepted',
    issue_date: '2025-01-20',
    valid_until: '2025-02-20',
    items: [],
    total: 28000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    company_id: 'c1',
    client_id: 'cl2',
    client_name: 'شركة الأفق',
    number: 'DEV-2025-0006',
    status: 'sent',
    issue_date: '2025-02-01',
    valid_until: '2025-03-01',
    items: [],
    total: 15000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    company_id: 'c1',
    client_id: 'cl3',
    client_name: 'مجموعة النجاح',
    number: 'DEV-2025-0005',
    status: 'draft',
    issue_date: '2025-02-10',
    valid_until: '2025-03-10',
    items: [],
    total: 9500,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export function QuotesPage() {
  const [search, setSearch] = useState('')

  const filtered = MOCK_QUOTES.filter(
    (q) => q.client_name.includes(search) || q.number.includes(search),
  )

  return (
    <AppShell
      pageTitle="عروض الأسعار"
      pageTitleFr="Devis"
      actions={
        <Button size="sm">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          عرض سعر جديد
        </Button>
      }
    >
      <div style={{ marginBottom: '16px' }}>
        <input
          className="form-input"
          placeholder="بحث... / Rechercher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: '320px' }}
        />
      </div>

      <div className="surface" style={{ overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontSize: '16px', fontWeight: 600 }}>لا توجد عروض أسعار</p>
            <p style={{ fontSize: '14px' }}>Aucun devis trouvé</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم العرض / N°</th>
                <th>العميل / Client</th>
                <th>صادر في / Émis</th>
                <th>صالح حتى / Valide jusqu'au</th>
                <th>المبلغ / Montant</th>
                <th>الحالة / Statut</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((q) => {
                const badge = quoteStatusBadge(q.status)
                return (
                  <tr key={q.id}>
                    <td>
                      <span className="mono" style={{ fontWeight: 600, color: 'var(--accent)' }}>
                        {q.number}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{q.client_name}</td>
                    <td className="mono" style={{ fontSize: '13px', color: 'var(--muted)' }}>
                      {q.issue_date}
                    </td>
                    <td className="mono" style={{ fontSize: '13px', color: 'var(--muted)' }}>
                      {q.valid_until}
                    </td>
                    <td>
                      <span className="mono" style={{ fontWeight: 600 }}>
                        {formatMAD(q.total)}
                      </span>
                    </td>
                    <td>
                      <Badge variant={badge.variant}>
                        {badge.label} / {badge.labelFr}
                      </Badge>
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
