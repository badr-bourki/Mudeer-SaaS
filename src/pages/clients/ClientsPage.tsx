import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { useUIStore } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'
import { PLANS } from '@/types'
import { ERRORS } from '@/lib/errors'
import { truncate } from '@/lib/utils'
import type { Client } from '@/types'

const clientSchema = z.object({
  name: z.string().min(2, ERRORS.required.ar),
  name_ar: z.string().optional(),
  email: z.string().email(ERRORS.email.ar).optional().or(z.literal('')),
  phone: z
    .string()
    .regex(/^(06|07|05|08)\d{8}$/, ERRORS.phone.ar)
    .optional()
    .or(z.literal('')),
  ice: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  notes: z.string().optional(),
})

type ClientForm = z.infer<typeof clientSchema>

// Mock data — replace with Supabase queries
const MOCK_CLIENTS: Client[] = [
  {
    id: '1',
    company_id: 'c1',
    name: 'مؤسسة التقدم',
    email: 'contact@taqadom.ma',
    phone: '0661234567',
    ice: '002000001000000',
    city: 'الدار البيضاء',
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    company_id: 'c1',
    name: 'شركة الأفق التجارية',
    email: 'info@ufuq.ma',
    phone: '0712345678',
    city: 'الرباط',
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    company_id: 'c1',
    name: 'مجموعة النجاح',
    email: 'hello@najah.ma',
    phone: '0521234567',
    city: 'فاس',
    status: 'inactive',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export function ClientsPage() {
  const { company } = useAuthStore()
  const { addToast } = useUIStore()
  const [clients, setClients] = useState<Client[]>(MOCK_CLIENTS)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null)

  const plan = company?.plan ?? 'trial'
  const planDetails = PLANS[plan]
  const atLimit =
    planDetails.maxClients !== null && clients.length >= planDetails.maxClients

  const filtered = clients.filter(
    (c) =>
      c.name.includes(search) ||
      (c.email ?? '').includes(search) ||
      (c.city ?? '').includes(search),
  )

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<ClientForm>({ resolver: zodResolver(clientSchema) })

  const onAdd = async (data: ClientForm) => {
    if (atLimit) {
      addToast(ERRORS.planLimitClients.ar, 'error')
      return
    }
    const newClient: Client = {
      id: crypto.randomUUID(),
      company_id: company?.id ?? '',
      name: data.name,
      name_ar: data.name_ar,
      email: data.email || undefined,
      phone: data.phone || undefined,
      ice: data.ice || undefined,
      address: data.address || undefined,
      city: data.city || undefined,
      notes: data.notes || undefined,
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    setClients((prev) => [newClient, ...prev])
    addToast('تم إضافة العميل بنجاح — Client ajouté', 'success')
    reset()
    setShowAdd(false)
  }

  const onDelete = (client: Client) => {
    setClients((prev) => prev.filter((c) => c.id !== client.id))
    addToast('تم حذف العميل — Client supprimé', 'success')
    setDeleteTarget(null)
  }

  return (
    <AppShell
      pageTitle="العملاء"
      pageTitleFr="Clients"
      actions={
        <Button
          onClick={() => {
            if (atLimit) {
              addToast(ERRORS.planLimitClients.ar, 'warning')
              return
            }
            setShowAdd(true)
          }}
          size="sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          إضافة عميل
        </Button>
      }
    >
      {/* Plan limit banner */}
      {atLimit && (
        <div
          style={{
            padding: '12px 16px',
            background: '#FEF9C3',
            border: '1px solid #FDE047',
            borderRadius: '10px',
            marginBottom: '20px',
            color: 'var(--warning)',
            fontSize: '14px',
          }}
        >
          ⚠️ لقد وصلت إلى الحد الأقصى ({planDetails.maxClients} عميل) في خطة {planDetails.nameAr}.{' '}
          <a href="/settings" style={{ fontWeight: 700, color: 'var(--accent)' }}>
            ترقية الخطة — Mettre à niveau
          </a>
        </div>
      )}

      {/* Search + stats */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <input
          className="form-input"
          placeholder="بحث عن عميل... / Rechercher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: '340px' }}
        />
        <span style={{ color: 'var(--muted)', fontSize: '14px', marginRight: 'auto' }}>
          {filtered.length} / {planDetails.maxClients ?? '∞'} عميل
        </span>
      </div>

      {/* Table */}
      <div className="surface" style={{ overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
            </svg>
            <p style={{ fontSize: '16px', fontWeight: 600 }}>لا يوجد عملاء</p>
            <p style={{ fontSize: '14px' }}>Aucun client trouvé</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>الاسم / Nom</th>
                <th>البريد / E-mail</th>
                <th>الهاتف / Tél</th>
                <th>المدينة / Ville</th>
                <th>الحالة / Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((client) => (
                <tr key={client.id}>
                  <td>
                    <span style={{ fontWeight: 600 }}>{client.name}</span>
                    {client.ice && (
                      <p
                        className="mono"
                        style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}
                      >
                        ICE: {client.ice}
                      </p>
                    )}
                  </td>
                  <td style={{ color: 'var(--muted)' }}>{client.email ?? '—'}</td>
                  <td className="mono" style={{ fontSize: '13px' }}>
                    {client.phone ?? '—'}
                  </td>
                  <td>{client.city ?? '—'}</td>
                  <td>
                    <Badge variant={client.status === 'active' ? 'green' : 'gray'}>
                      {client.status === 'active' ? 'نشط / Actif' : 'غير نشط / Inactif'}
                    </Badge>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(client)}
                        title="حذف"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <polyline points="3 6 5 6 21 6"/><path d="m19 6-.867 12.142A2 2 0 0 1 16.138 20H7.862a2 2 0 0 1-1.995-1.858L5 6m5 0V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2"/>
                        </svg>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Modal */}
      <Modal
        open={showAdd}
        onClose={() => { setShowAdd(false); reset() }}
        title="إضافة عميل جديد"
        titleFr="Ajouter un client"
        footer={
          <>
            <Button onClick={handleSubmit(onAdd)} isLoading={isSubmitting}>
              إضافة — Ajouter
            </Button>
            <Button variant="secondary" onClick={() => { setShowAdd(false); reset() }}>
              إلغاء — Annuler
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input label="الاسم" labelFr="Nom" placeholder="مؤسسة الأفق" error={errors.name?.message} {...register('name')} />
            <Input label="الاسم بالعربية" placeholder="مؤسسة الأفق" {...register('name_ar')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input label="البريد الإلكتروني" labelFr="E-mail" type="email" placeholder="contact@example.ma" error={errors.email?.message} {...register('email')} />
            <Input label="الهاتف" labelFr="Téléphone" placeholder="06XXXXXXXX" error={errors.phone?.message} {...register('phone')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <Input label="ICE" placeholder="000000000000000" {...register('ice')} />
            <Input label="المدينة" labelFr="Ville" placeholder="الدار البيضاء" {...register('city')} />
            <Input label="العنوان" labelFr="Adresse" placeholder="شارع..." {...register('address')} />
          </div>
          <Textarea label="ملاحظات" labelFr="Notes" placeholder="..." {...register('notes')} />
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="تأكيد الحذف"
        titleFr="Confirmer la suppression"
        footer={
          <>
            <Button variant="danger" onClick={() => deleteTarget && onDelete(deleteTarget)}>
              حذف — Supprimer
            </Button>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              إلغاء — Annuler
            </Button>
          </>
        }
      >
        <p style={{ color: 'var(--muted)' }}>
          هل أنت متأكد من حذف العميل{' '}
          <strong style={{ color: 'var(--ink)' }}>
            {truncate(deleteTarget?.name ?? '', 30)}
          </strong>
          ؟ لا يمكن التراجع عن هذا الإجراء.
        </p>
        <p style={{ color: 'var(--muted)', fontSize: '13px', marginTop: '6px' }}>
          Confirmez-vous la suppression de ce client ? Cette action est irréversible.
        </p>
      </Modal>
    </AppShell>
  )
}
