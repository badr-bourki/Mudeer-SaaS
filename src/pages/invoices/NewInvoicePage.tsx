import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { useUIStore } from '@/stores/uiStore'
import { formatMAD, computeInvoiceTotals } from '@/lib/utils'
import type { InvoiceItem, TVARate } from '@/types'

const TVA_RATES: TVARate[] = [0, 7, 10, 14, 20]

const MOCK_CLIENTS = [
  { id: 'cl1', name: 'مؤسسة التقدم' },
  { id: 'cl2', name: 'شركة الأفق' },
  { id: 'cl3', name: 'مجموعة النجاح' },
]

const MOCK_PRODUCTS = [
  { id: 'p1', name: 'تطوير ويب', unit_price: 5000, tva_rate: 20 as TVARate },
  { id: 'p2', name: 'استشارات', unit_price: 1200, tva_rate: 20 as TVARate },
  { id: 'p3', name: 'تصميم جرافيك', unit_price: 800, tva_rate: 20 as TVARate },
]

function newItem(): InvoiceItem {
  return {
    id: crypto.randomUUID(),
    description: '',
    quantity: 1,
    unit_price: 0,
    tva_rate: 20,
    discount_pct: 0,
  }
}

export function NewInvoicePage() {
  const navigate = useNavigate()
  const { addToast } = useUIStore()

  const [clientId, setClientId] = useState('')
  const [issueDate, setIssueDate] = useState(
    new Date().toISOString().split('T')[0],
  )
  const [dueDate, setDueDate] = useState('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState<InvoiceItem[]>([newItem()])
  const [isSaving, setIsSaving] = useState(false)

  const totals = computeInvoiceTotals(items)

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    )
  }

  const addItem = () => setItems((prev) => [...prev, newItem()])
  const removeItem = (id: string) =>
    setItems((prev) => prev.filter((i) => i.id !== id))

  const fillFromProduct = (itemId: string, productId: string) => {
    const p = MOCK_PRODUCTS.find((pr) => pr.id === productId)
    if (!p) return
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              description: p.name,
              unit_price: p.unit_price,
              tva_rate: p.tva_rate,
            }
          : item,
      ),
    )
  }

  const handleSave = async (status: 'draft' | 'sent') => {
    if (!clientId) {
      addToast('يرجى اختيار العميل — Veuillez choisir un client', 'error')
      return
    }
    setIsSaving(true)
    // Simulate save
    await new Promise((r) => setTimeout(r, 800))
    setIsSaving(false)
    addToast(
      status === 'draft'
        ? 'تم حفظ المسودة — Brouillon sauvegardé'
        : 'تم إرسال الفاتورة — Facture envoyée',
      'success',
    )
    navigate('/invoices')
  }

  return (
    <AppShell
      pageTitle="فاتورة جديدة"
      pageTitleFr="Nouvelle facture"
      actions={
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button variant="secondary" size="sm" onClick={() => navigate('/invoices')}>
            إلغاء
          </Button>
          <Button
            variant="secondary"
            size="sm"
            isLoading={isSaving}
            onClick={() => handleSave('draft')}
          >
            حفظ مسودة — Brouillon
          </Button>
          <Button
            size="sm"
            isLoading={isSaving}
            onClick={() => handleSave('sent')}
          >
            إرسال — Envoyer
          </Button>
        </div>
      }
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 320px',
          gap: '20px',
          alignItems: 'start',
        }}
      >
        {/* Left: Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Header info */}
          <div className="surface" style={{ padding: '24px' }}>
            <h3
              style={{
                fontSize: '15px',
                fontWeight: 700,
                marginBottom: '16px',
                color: 'var(--muted)',
              }}
            >
              معلومات الفاتورة / Informations
            </h3>
            <div
              style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}
            >
              <Select
                label="العميل"
                labelFr="Client"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
              >
                <option value="">— اختر عميلاً —</option>
                {MOCK_CLIENTS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <Input
                label="تاريخ الإصدار"
                labelFr="Date d'émission"
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
              />
              <Input
                label="تاريخ الاستحقاق"
                labelFr="Date d'échéance"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          {/* Line items */}
          <div className="surface" style={{ padding: '24px' }}>
            <h3
              style={{
                fontSize: '15px',
                fontWeight: 700,
                marginBottom: '16px',
                color: 'var(--muted)',
              }}
            >
              السطور / Lignes
            </h3>

            {/* Items header */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 80px 110px 90px 70px 32px',
                gap: '8px',
                marginBottom: '8px',
                paddingBottom: '8px',
                borderBottom: '1px solid var(--border)',
              }}
            >
              {['الوصف', 'الكمية', 'السعر (DH)', 'TVA', 'الخصم %', ''].map(
                (h) => (
                  <span
                    key={h}
                    style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600 }}
                  >
                    {h}
                  </span>
                ),
              )}
            </div>

            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 80px 110px 90px 70px 32px',
                  gap: '8px',
                  marginBottom: '8px',
                  alignItems: 'start',
                }}
              >
                {/* Description + product picker */}
                <div>
                  <select
                    className="form-input"
                    style={{ marginBottom: '6px', fontSize: '12px', padding: '6px 10px' }}
                    defaultValue=""
                    onChange={(e) => fillFromProduct(item.id, e.target.value)}
                  >
                    <option value="">من الكتالوج...</option>
                    {MOCK_PRODUCTS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <input
                    className="form-input"
                    placeholder="وصف الخدمة / article..."
                    value={item.description}
                    onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                  />
                </div>
                <input
                  className="form-input mono"
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(item.id, 'quantity', Number(e.target.value))
                  }
                />
                <input
                  className="form-input mono"
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.unit_price}
                  onChange={(e) =>
                    updateItem(item.id, 'unit_price', Number(e.target.value))
                  }
                />
                <select
                  className="form-input"
                  value={item.tva_rate}
                  onChange={(e) =>
                    updateItem(item.id, 'tva_rate', Number(e.target.value) as TVARate)
                  }
                >
                  {TVA_RATES.map((r) => (
                    <option key={r} value={r}>
                      {r}%
                    </option>
                  ))}
                </select>
                <input
                  className="form-input mono"
                  type="number"
                  min="0"
                  max="100"
                  value={item.discount_pct}
                  onChange={(e) =>
                    updateItem(item.id, 'discount_pct', Number(e.target.value))
                  }
                />
                <button
                  onClick={() => removeItem(item.id)}
                  className="btn btn-ghost btn-icon"
                  disabled={items.length === 1}
                  style={{ marginTop: '26px' }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}

            <Button variant="secondary" size="sm" onClick={addItem} style={{ marginTop: '8px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
              إضافة سطر — Ajouter une ligne
            </Button>
          </div>

          {/* Notes */}
          <div className="surface" style={{ padding: '24px' }}>
            <Textarea
              label="ملاحظات"
              labelFr="Notes"
              placeholder="شروط الدفع، ملاحظات إضافية..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        {/* Right: Totals */}
        <div className="surface" style={{ padding: '24px', position: 'sticky', top: '80px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>
            الملخص / Récapitulatif
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--muted)', fontSize: '14px' }}>HT</span>
              <span className="mono" style={{ fontWeight: 500 }}>
                {formatMAD(totals.subtotal)}
              </span>
            </div>

            {totals.tva_breakdown.map((b) => (
              <div
                key={b.rate}
                style={{ display: 'flex', justifyContent: 'space-between' }}
              >
                <span style={{ color: 'var(--muted)', fontSize: '14px' }}>
                  TVA {b.rate}%
                </span>
                <span className="mono" style={{ fontWeight: 500 }}>
                  {formatMAD(b.amount)}
                </span>
              </div>
            ))}

            <hr className="divider" />

            <div
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span style={{ fontWeight: 700, fontSize: '16px' }}>المجموع / Total TTC</span>
              <span
                className="mono"
                style={{ fontWeight: 700, fontSize: '20px', color: 'var(--accent)' }}
              >
                {formatMAD(totals.total)}
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: '20px',
              padding: '12px',
              background: 'var(--bg)',
              borderRadius: '8px',
              fontSize: '12px',
              color: 'var(--muted)',
            }}
          >
            <p style={{ fontWeight: 600, marginBottom: '4px' }}>الشركة المُصدِرة</p>
            <p>ICE: — — —</p>
            <p>RC: — — —</p>
            <p>IF: — — —</p>
          </div>

          <Button
            style={{ width: '100%', marginTop: '16px' }}
            isLoading={isSaving}
            onClick={() => handleSave('sent')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="M22 2 11 13"/>
            </svg>
            إرسال الفاتورة
          </Button>
        </div>
      </div>
    </AppShell>
  )
}
