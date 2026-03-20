import { AppShell } from '@/components/layout/AppShell'
import { useAuthStore } from '@/stores/authStore'
import { formatMAD } from '@/lib/utils'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

// Mock data — replace with real Supabase queries
const MOCK_KPI = {
  revenueMTD: 84500,
  invoicesIssued: 12,
  clients: 34,
  outstanding: 17000,
}

const MOCK_CHART = [
  { month: 'سبت', monthFr: 'Sep', revenue: 42000 },
  { month: 'أكت', monthFr: 'Oct', revenue: 61000 },
  { month: 'نوف', monthFr: 'Nov', revenue: 38000 },
  { month: 'ديس', monthFr: 'Déc', revenue: 75000 },
  { month: 'يناير', monthFr: 'Jan', revenue: 58000 },
  { month: 'فبراير', monthFr: 'Fév', revenue: 84500 },
]

const MOCK_INVOICES = [
  { id: '1', client: 'مؤسسة التقدم', number: 'FAC-2025-0042', amount: 12500, status: 'paid' },
  { id: '2', client: 'شركة الأفق', number: 'FAC-2025-0041', amount: 8200, status: 'sent' },
  { id: '3', client: 'مجموعة النجاح', number: 'FAC-2025-0040', amount: 31000, status: 'overdue' },
  { id: '4', client: 'المؤسسة الرائدة', number: 'FAC-2025-0039', amount: 6000, status: 'draft' },
]

const STATUS_MAP: Record<string, { ar: string; fr: string; color: string; bg: string }> = {
  paid: { ar: 'مدفوعة', fr: 'Payée', color: 'var(--success)', bg: '#DCFCE7' },
  sent: { ar: 'مرسلة', fr: 'Envoyée', color: 'var(--accent)', bg: '#DBEAFE' },
  overdue: { ar: 'متأخرة', fr: 'En retard', color: 'var(--danger)', bg: '#FEE2E2' },
  draft: { ar: 'مسودة', fr: 'Brouillon', color: 'var(--warning)', bg: '#FEF9C3' },
}

const KPI_CARDS = [
  {
    label: 'الإيرادات — هذا الشهر',
    labelFr: 'Revenus — Ce mois',
    value: formatMAD(MOCK_KPI.revenueMTD),
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
    color: 'var(--success)',
    bg: '#DCFCE7',
  },
  {
    label: 'الفواتير الصادرة',
    labelFr: 'Factures émises',
    value: String(MOCK_KPI.invoicesIssued),
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    ),
    color: 'var(--accent)',
    bg: '#DBEAFE',
    mono: false,
  },
  {
    label: 'العملاء النشطون',
    labelFr: 'Clients actifs',
    value: String(MOCK_KPI.clients),
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
      </svg>
    ),
    color: '#7C3AED',
    bg: '#F3E8FF',
    mono: false,
  },
  {
    label: 'المبالغ المعلقة',
    labelFr: 'Montants en attente',
    value: formatMAD(MOCK_KPI.outstanding),
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="10" /><path d="M12 8v4l3 3" />
      </svg>
    ),
    color: 'var(--warning)',
    bg: '#FEF9C3',
  },
]

export function DashboardPage() {
  const { appUser } = useAuthStore()

  return (
    <AppShell
      pageTitle="لوحة التحكم"
      pageTitleFr="Tableau de bord"
    >
      {/* Greeting */}
      <div style={{ marginBottom: '28px' }}>
        <h2
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '22px',
            fontWeight: 700,
            color: 'var(--ink)',
          }}
        >
          مرحباً{appUser ? `، ${appUser.full_name}` : ''} 👋
        </h2>
        <p style={{ color: 'var(--muted)', marginTop: '4px' }}>
          Bonjour — voici un aperçu de votre activité
        </p>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        {KPI_CARDS.map((kpi) => (
          <div key={kpi.label} className="kpi-card animate-fade-in">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: kpi.bg,
                  color: kpi.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {kpi.icon}
              </div>
            </div>
            <p className="kpi-value">{kpi.value}</p>
            <div style={{ marginTop: '6px' }}>
              <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--ink)' }}>
                {kpi.label}
              </p>
              <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '1px' }}>
                {kpi.labelFr}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Recent Invoices */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 400px',
          gap: '20px',
          alignItems: 'start',
        }}
      >
        {/* Revenue Chart */}
        <div className="surface" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700 }}>الإيرادات الشهرية</h3>
            <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
              Revenus mensuels (MAD)
            </p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MOCK_CHART} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: 'var(--muted)', fontFamily: 'inherit' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: 'var(--muted)', fontFamily: 'var(--font-mono)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}K`}
                orientation="right"
              />
              <Tooltip
                formatter={(value: number) => [formatMAD(value), 'الإيرادات']}
                contentStyle={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  fontFamily: 'inherit',
                  fontSize: '13px',
                }}
              />
              <Bar
                dataKey="revenue"
                fill="var(--accent)"
                radius={[6, 6, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Invoices */}
        <div className="surface" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700 }}>آخر الفواتير</h3>
            <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
              Dernières factures
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {MOCK_INVOICES.map((inv) => {
              const s = STATUS_MAP[inv.status]
              return (
                <div
                  key={inv.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    background: 'var(--bg)',
                    borderRadius: '8px',
                    gap: '12px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <p
                      style={{
                        fontSize: '14px',
                        fontWeight: 600,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {inv.client}
                    </p>
                    <p
                      className="mono"
                      style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}
                    >
                      {inv.number}
                    </p>
                  </div>
                  <div style={{ textAlign: 'left', flexShrink: 0 }}>
                    <p
                      className="mono"
                      style={{ fontSize: '13px', fontWeight: 600 }}
                    >
                      {formatMAD(inv.amount)}
                    </p>
                    <span
                      style={{
                        display: 'inline-block',
                        marginTop: '4px',
                        padding: '1px 8px',
                        borderRadius: '99px',
                        fontSize: '11px',
                        fontWeight: 500,
                        background: s.bg,
                        color: s.color,
                      }}
                    >
                      {s.ar}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
