import { useState } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { PLANS, type Plan } from '@/types'
import { formatMAD } from '@/lib/utils'

const PLAN_ORDER: Plan[] = ['trial', 'starter', 'pro', 'business']

export function SettingsPage() {
  const { company, appUser } = useAuthStore()
  const { addToast } = useUIStore()

  // Company form state (pre-filled from store)
  const [companyName, setCompanyName] = useState(company?.name ?? '')
  const [ice, setIce] = useState(company?.ice ?? '')
  const [rc, setRc] = useState(company?.rc ?? '')
  const [ifNum, setIfNum] = useState(company?.if_number ?? '')
  const [phone, setPhone] = useState(company?.phone ?? '')
  const [email, setEmail] = useState(company?.email ?? '')
  const [address, setAddress] = useState(company?.address ?? '')
  const [city, setCity] = useState(company?.city ?? '')
  const [isSaving, setIsSaving] = useState(false)

  const currentPlan: Plan = company?.plan ?? 'trial'
  const planDetails = PLANS[currentPlan]

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise((r) => setTimeout(r, 800))
    setIsSaving(false)
    addToast('تم حفظ الإعدادات — Paramètres sauvegardés', 'success')
  }

  return (
    <AppShell
      pageTitle="الإعدادات"
      pageTitleFr="Paramètres"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '700px' }}>
        {/* Company info */}
        <div className="surface" style={{ padding: '28px' }}>
          <h3
            style={{
              fontSize: '16px',
              fontWeight: 700,
              marginBottom: '4px',
            }}
          >
            معلومات الشركة
          </h3>
          <p style={{ color: 'var(--muted)', fontSize: '13px', marginBottom: '20px' }}>
            Informations de l'entreprise — ICE / RC / IF obligatoires sur les factures
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input
              label="اسم الشركة"
              labelFr="Nom de l'entreprise"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="مؤسسة الأفق للتجارة"
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <Input
                label="ICE"
                helpText="15 أرقام"
                value={ice}
                onChange={(e) => setIce(e.target.value)}
                placeholder="000000000000000"
              />
              <Input
                label="RC"
                value={rc}
                onChange={(e) => setRc(e.target.value)}
                placeholder="12345"
              />
              <Input
                label="IF"
                value={ifNum}
                onChange={(e) => setIfNum(e.target.value)}
                placeholder="67890"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <Input
                label="الهاتف"
                labelFr="Téléphone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="06XXXXXXXX"
              />
              <Input
                label="البريد الإلكتروني"
                labelFr="E-mail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@societe.ma"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <Input
                label="العنوان"
                labelFr="Adresse"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="شارع محمد الخامس"
              />
              <Input
                label="المدينة"
                labelFr="Ville"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="الدار البيضاء"
              />
            </div>

            <div>
              <Button onClick={handleSave} isLoading={isSaving}>
                حفظ — Enregistrer
              </Button>
            </div>
          </div>
        </div>

        {/* Subscription */}
        <div className="surface" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>
            الاشتراك
          </h3>
          <p style={{ color: 'var(--muted)', fontSize: '13px', marginBottom: '20px' }}>
            Abonnement — التجربة المجانية 60 يوم
          </p>

          <div
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}
          >
            {PLAN_ORDER.map((p) => {
              const pd = PLANS[p]
              const isActive = p === currentPlan
              return (
                <div
                  key={p}
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    border: `2px solid ${isActive ? 'var(--accent)' : 'var(--border)'}`,
                    background: isActive ? '#EEF2FF' : 'var(--surface)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '15px', color: isActive ? 'var(--accent)' : 'var(--ink)' }}>
                        {pd.nameAr}
                        {isActive && (
                          <span
                            style={{
                              fontSize: '11px',
                              background: 'var(--accent)',
                              color: '#fff',
                              padding: '1px 6px',
                              borderRadius: '99px',
                              marginRight: '6px',
                            }}
                          >
                            خطتك الحالية
                          </span>
                        )}
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--muted)' }}>{pd.nameFr}</p>
                    </div>
                    <p className="mono" style={{ fontWeight: 700, fontSize: '14px' }}>
                      {pd.price === 0 ? 'مجاناً' : `${formatMAD(pd.price)}/شهر`}
                    </p>
                  </div>
                  <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--muted)' }}>
                    <span>
                      {pd.maxClients === null ? 'عملاء غير محدودين' : `${pd.maxClients} عميل`}
                    </span>
                    {pd.whatsapp && (
                      <span style={{ marginRight: '8px' }}>• واتساب ✓</span>
                    )}
                    <span style={{ marginRight: '8px' }}>• {pd.maxUsers} مستخدم</span>
                  </div>
                  {!isActive && (
                    <Button
                      size="sm"
                      variant={pd.price > planDetails.price ? 'primary' : 'secondary'}
                      style={{ marginTop: '12px', width: '100%' }}
                      onClick={() =>
                        addToast("سيتم تحويلك لبوابة الدفع قريباً — Paiement en cours d'intégration", 'info')
                      }
                    >
                      {pd.price > planDetails.price ? 'ترقية — Passer au ' + pd.nameFr : 'خفض الخطة'}
                    </Button>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* WhatsApp */}
        <div className="surface" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>
                تكامل واتساب
              </h3>
              <p style={{ color: 'var(--muted)', fontSize: '13px', marginTop: '4px' }}>
                Intégration WhatsApp — Pro & Business uniquement
              </p>
            </div>
            <div
              style={{
                position: 'relative',
                width: '44px',
                height: '24px',
                borderRadius: '99px',
                background: planDetails.whatsapp ? 'var(--success)' : 'var(--border)',
                cursor: planDetails.whatsapp ? 'pointer' : 'not-allowed',
                opacity: planDetails.whatsapp ? 1 : 0.5,
                transition: 'background 200ms ease',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '3px',
                  right: planDetails.whatsapp ? '3px' : '22px',
                  left: planDetails.whatsapp ? '22px' : '3px',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: '#fff',
                  transition: 'all 200ms ease',
                  boxShadow: '0 1px 3px rgba(0,0,0,.2)',
                }}
              />
            </div>
          </div>
          {!planDetails.whatsapp && (
            <div
              style={{
                marginTop: '14px',
                padding: '10px 14px',
                background: '#EEF2FF',
                borderRadius: '8px',
                fontSize: '13px',
                color: 'var(--accent)',
              }}
            >
              🔒 هذه الميزة متاحة في خطة Pro وما فوق. ترقّ لتفعيل إرسال الفواتير والتذكيرات عبر واتساب.
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="surface" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
            الملف الشخصي / Profil
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                background: 'var(--accent)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-heading)',
                fontSize: '22px',
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {appUser?.full_name?.charAt(0) ?? '?'}
            </div>
            <div>
              <p style={{ fontWeight: 700 }}>{appUser?.full_name ?? '—'}</p>
              <p style={{ fontSize: '13px', color: 'var(--muted)' }}>{appUser?.email ?? '—'}</p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
