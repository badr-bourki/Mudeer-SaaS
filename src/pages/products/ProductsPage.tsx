import { useState } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { useUIStore } from '@/stores/uiStore'
import { formatMAD } from '@/lib/utils'
import type { Product } from '@/types'

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    company_id: 'c1',
    name: 'تطوير تطبيق ويب',
    name_ar: 'تطوير تطبيق ويب',
    type: 'service',
    unit_price: 5000,
    tva_rate: 20,
    unit: 'jour',
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    company_id: 'c1',
    name: 'استشارات تقنية',
    type: 'service',
    unit_price: 1200,
    tva_rate: 20,
    unit: 'heure',
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    company_id: 'c1',
    name: 'تصميم شعار احترافي',
    type: 'service',
    unit_price: 2500,
    tva_rate: 20,
    unit: 'unité',
    is_active: false,
    created_at: new Date().toISOString(),
  },
]

export function ProductsPage() {
  const { addToast } = useUIStore()
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS)
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [type, setType] = useState<'product' | 'service'>('service')
  const [price, setPrice] = useState('')
  const [tva, setTva] = useState('20')
  const [unit, setUnit] = useState('')

  const handleAdd = () => {
    if (!name || !price) {
      addToast('يرجى ملء الحقول الإلزامية', 'error')
      return
    }
    const p: Product = {
      id: crypto.randomUUID(),
      company_id: 'c1',
      name,
      type,
      unit_price: Number(price),
      tva_rate: Number(tva) as Product['tva_rate'],
      unit: unit || undefined,
      is_active: true,
      created_at: new Date().toISOString(),
    }
    setProducts((prev) => [p, ...prev])
    addToast('تم إضافة المنتج / الخدمة — Produit ajouté', 'success')
    setShowAdd(false)
    setName(''); setPrice(''); setUnit('')
  }

  return (
    <AppShell
      pageTitle="المنتجات والخدمات"
      pageTitleFr="Produits & Services"
      actions={
        <Button size="sm" onClick={() => setShowAdd(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          إضافة منتج / خدمة
        </Button>
      }
    >
      <div className="surface" style={{ overflow: 'hidden' }}>
        {products.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontSize: '16px', fontWeight: 600 }}>لا توجد منتجات</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>الاسم / Nom</th>
                <th>النوع / Type</th>
                <th>الوحدة / Unité</th>
                <th>السعر / Prix</th>
                <th>TVA</th>
                <th>الحالة / Statut</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td>
                    <Badge variant={p.type === 'service' ? 'blue' : 'yellow'}>
                      {p.type === 'service' ? 'خدمة / Service' : 'منتج / Produit'}
                    </Badge>
                  </td>
                  <td style={{ color: 'var(--muted)' }}>{p.unit ?? '—'}</td>
                  <td>
                    <span className="mono" style={{ fontWeight: 600 }}>
                      {formatMAD(p.unit_price)}
                    </span>
                  </td>
                  <td className="mono">{p.tva_rate}%</td>
                  <td>
                    <Badge variant={p.is_active ? 'green' : 'gray'}>
                      {p.is_active ? 'نشط' : 'غير نشط'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="إضافة منتج / خدمة"
        titleFr="Ajouter un produit / service"
        footer={
          <>
            <Button onClick={handleAdd}>إضافة — Ajouter</Button>
            <Button variant="secondary" onClick={() => setShowAdd(false)}>إلغاء</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input label="الاسم" labelFr="Nom" value={name} onChange={(e) => setName(e.target.value)} placeholder="برمجة نظام إدارة..." />
          <Select label="النوع" labelFr="Type" value={type} onChange={(e) => setType(e.target.value as 'product' | 'service')}>
            <option value="service">خدمة / Service</option>
            <option value="product">منتج / Produit</option>
          </Select>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
            <Input label="السعر (DH)" labelFr="Prix" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="1000" />
            <Select label="TVA" value={tva} onChange={(e) => setTva(e.target.value)}>
              {[0, 7, 10, 14, 20].map((r) => <option key={r} value={r}>{r}%</option>)}
            </Select>
            <Input label="الوحدة" labelFr="Unité" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="jour / heure" />
          </div>
        </div>
      </Modal>
    </AppShell>
  )
}
