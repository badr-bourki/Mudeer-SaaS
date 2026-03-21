import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2, Save, Send, ArrowRight, ArrowLeft } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { ROUTES } from '@/router'
import { generateInvoiceNumber, formatCurrency, computeInvoiceTotals } from '@/lib/formatters'
import { useClients } from '@/store/clientsStore'
import { useProducts } from '@/store/productsStore'
import { useCreateInvoice } from '@/store/invoicesStore'
import type { Invoice, InvoiceItem, TVABreakdown } from '@/types'

import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { parseSupabaseError, getBilingualMessage } from '@/lib/errors'

const invoiceItemSchema = z.object({
  product_id: z.string().optional().nullable(),
  description: z.string().min(1, 'Required'),
  desc_fr: z.string().optional(),
  quantity: z.coerce.number().min(1),
  unit_price: z.coerce.number().min(0),
  tva_rate: z.coerce.number().refine(v => [0, 7, 10, 14, 20].includes(v)),
})

const invoiceSchema = z.object({
  client_id: z.string().min(1, 'Required'),
  number: z.string().min(1),
  date: z.string().min(1),
  due_date: z.string().min(1),
  lang: z.enum(['ar', 'fr']),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, 'At least one item is required'),
})

type InvoiceFormInputs = z.infer<typeof invoiceSchema>

export default function NewInvoicePage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  const navigate = useNavigate()
  
  const { data: clients = [] } = useClients(company?.id)
  const { data: products = [] } = useProducts(company?.id)
  const createInvoice = useCreateInvoice()

  const defaultDate = new Date().toISOString().split('T')[0]
  const defaultDueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<InvoiceFormInputs>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      client_id: '',
      number: generateInvoiceNumber(null), // Should be fetched from DB counting
      date: defaultDate,
      due_date: defaultDueDate,
      lang: 'ar',
      notes: '',
      items: [{ product_id: '', description: '', desc_fr: '', quantity: 1, unit_price: 0, tva_rate: 20 }]
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items'
  })

  const watchItems = watch('items')
  
  // Compute totals reactively
  const itemsForCompute = watchItems.map(item => ({
    qty: item.quantity || 0,
    price: item.unit_price || 0,
    tva: (item.tva_rate || 20) as 0|7|10|14|20
  }))
  const totals = computeInvoiceTotals(itemsForCompute)

  const [formError, setFormError] = useState<string | null>(null)

  const handleProductSelect = (index: number, productId: string) => {
    if (!productId) return
    const product = products.find(p => p.id === productId)
    if (product) {
      setValue(`items.${index}.description`, product.name)
      if (product.name_fr) setValue(`items.${index}.desc_fr`, product.name_fr)
      setValue(`items.${index}.unit_price`, product.unit_price)
      setValue(`items.${index}.tva_rate`, product.tva_rate)
    }
  }

  const onSubmit = async (data: InvoiceFormInputs, saveAction: 'draft' | 'sent') => {
    if (!company) return
    setFormError(null)

    const invoicePayload: Omit<Invoice, 'id' | 'created_at'> = {
      company_id: company.id,
      client_id: data.client_id,
      number: data.number,
      date: data.date,
      due_date: data.due_date,
      status: saveAction,
      lang: data.lang,
      subtotal: totals.subtotal,
      tva_amount: totals.total_tva,
      total: totals.total,
      notes: data.notes,
      sent_at: saveAction === 'sent' ? new Date().toISOString() : undefined,
    }

    const itemsPayload = data.items.map((item, idx) => ({
      product_id: item.product_id || undefined,
      description: item.description,
      desc_fr: item.desc_fr,
      quantity: item.quantity,
      unit_price: item.unit_price,
      tva_rate: item.tva_rate as any,
      total: item.quantity * item.unit_price,
      sort_order: idx
    }))

    try {
      await createInvoice.mutateAsync({ invoice: invoicePayload, items: itemsPayload })
      navigate(ROUTES.invoices)
    } catch (err) {
      setFormError(getBilingualMessage(parseSupabaseError(err), lang))
    }
  }

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <div className="mb-6 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-sm font-medium text-muted hover:text-ink flex items-center gap-2">
          {lang === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          {t('btn.back')}
        </button>
      </div>

      <PageHeader title={lang === 'ar' ? 'إنشاء فاتورة جديدة' : 'Nouvelle facture'} />

      {formError && (
        <div className="bg-danger/10 text-danger text-sm font-medium p-4 rounded-md mb-6">
          {formError}
        </div>
      )}

      <form className="space-y-6">
        {/* Top Details */}
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Select
              label={lang === 'ar' ? 'العميل' : 'Client'}
              {...register('client_id')}
              error={errors.client_id?.message}
            >
              <option value="">{lang === 'ar' ? '-- اختر العميل --' : '-- Choisir --'}</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>

            <Input
              label={lang === 'ar' ? 'رقم الفاتورة' : 'Numéro'}
              {...register('number')}
              dir="ltr"
              className="text-left font-mono"
            />

            <Input
              type="date"
              label={lang === 'ar' ? 'تاريخ الإصدار' : 'Date d\'émission'}
              {...register('date')}
            />

            <Input
              type="date"
              label={lang === 'ar' ? 'تاريخ الاستحقاق' : 'Date d\'échéance'}
              {...register('due_date')}
            />
          </div>
        </Card>

        {/* Dynamic Items */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-ink mb-4 border-b border-border pb-2">
            {lang === 'ar' ? 'البنود' : 'Articles'}
          </h3>

          <div className="space-y-4">
            {/* Table Header (Desktop) */}
            <div className="hidden md:grid grid-cols-12 gap-4 text-xs font-bold text-muted uppercase tracking-wider px-2">
              <div className="col-span-4">{lang === 'ar' ? 'المنتج / الوصف' : 'Produit / Description'}</div>
              <div className="col-span-2">{lang === 'ar' ? 'الكمية' : 'Qté'}</div>
              <div className="col-span-3">{lang === 'ar' ? 'السعر (HT)' : 'Prix (HT)'}</div>
              <div className="col-span-2 text-center">TVA</div>
              <div className="col-span-1 text-center"></div>
            </div>

            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start bg-bg p-4 md:p-2 md:bg-transparent rounded-md border border-border md:border-none relative">
                
                {/* Description Column */}
                <div className="col-span-1 md:col-span-4 space-y-2">
                  <Select
                    className="text-sm font-medium"
                    {...register(`items.${index}.product_id`)}
                    onChange={(e) => {
                      register(`items.${index}.product_id`).onChange(e)
                      handleProductSelect(index, e.target.value)
                    }}
                  >
                    <option value="">{lang === 'ar' ? 'بند مخصص...' : 'Ligne personnalisée...'}</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </Select>
                  <Input 
                    placeholder={lang === 'ar' ? 'اكتب تفاصيل الخدمة...' : 'Description...'}
                    {...register(`items.${index}.description`)}
                    error={errors.items?.[index]?.description?.message}
                  />
                </div>

                {/* Quantity */}
                <div className="col-span-1 md:col-span-2">
                  <Input 
                    type="number" step="1" min="1"
                    label={lang === 'ar' ? 'الكمية' : 'Qté'} className="md:!mt-0 font-mono"
                    {...register(`items.${index}.quantity`)}
                  />
                </div>

                {/* Price */}
                <div className="col-span-1 md:col-span-3">
                   <Input 
                    type="number" step="0.01" min="0" dir="ltr"
                    label={lang === 'ar' ? 'السعر (HT)' : 'Prix (HT)'} className="md:!mt-0 font-mono text-left"
                    {...register(`items.${index}.unit_price`)}
                  />
                </div>

                {/* TVA */}
                <div className="col-span-1 md:col-span-2">
                  <Select
                    label="TVA" className="md:!mt-0"
                    {...register(`items.${index}.tva_rate`, { valueAsNumber: true })}
                  >
                    <option value="20">20%</option>
                    <option value="14">14%</option>
                    <option value="10">10%</option>
                    <option value="7">7%</option>
                    <option value="0">0%</option>
                  </Select>
                </div>

                {/* Remove */}
                <div className="col-span-1 relative md:static -top-4 -right-4 md:top-0 md:right-0 flex justify-end md:justify-center md:pt-4">
                  <button 
                    type="button" 
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                    className="p-2 text-muted hover:text-danger rounded-full hover:bg-danger/10 disabled:opacity-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Button 
            type="button" 
            variant="ghost" 
            onClick={() => append({ product_id: '', description: '', desc_fr: '', quantity: 1, unit_price: 0, tva_rate: 20 })}
            className="mt-6 text-accent gap-2 font-bold"
          >
            <Plus className="w-4 h-4" />
            {lang === 'ar' ? 'إضافة بند آخر' : 'Ajouter une ligne'}
          </Button>
        </Card>

        {/* Footer: Notes & Totals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 flex flex-col justify-between">
             <div className="mb-4">
                <Select
                  label={lang === 'ar' ? 'لغة الفاتورة' : 'Langue du document'}
                  {...register('lang')}
                >
                  <option value="ar">{lang === 'ar' ? 'العربية' : 'Arabe'}</option>
                  <option value="fr">{lang === 'ar' ? 'الفرنسية' : 'Français'}</option>
                </Select>
             </div>
             <Textarea
               label={lang === 'ar' ? 'ملاحظات للعميل' : 'Notes ou conditions'}
               {...register('notes')}
               className="min-h-[120px]"
             />
          </Card>

          <Card className="p-6 bg-accent-light/30 border-accent/20">
            <h3 className="text-lg font-bold text-ink mb-6">{lang === 'ar' ? 'التفاصيل المالية' : 'Récapitulatif'}</h3>
            
            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between items-center text-muted">
                <span className="font-sans">{lang === 'ar' ? 'المجموع (بدون ضريبة)' : 'Total HT'}</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              
              {totals.tva_breakdown.map((tva, i) => (
                <div key={i} className="flex justify-between items-center text-muted">
                  <span className="font-sans">TVA ({tva.rate}%)</span>
                  <span>{formatCurrency(tva.amount)}</span>
                </div>
              ))}

              <div className="flex justify-between items-center text-muted border-b border-border/50 pb-3">
                <span className="font-sans">{lang === 'ar' ? 'إجمالي الضريبة' : 'Total TVA'}</span>
                <span>{formatCurrency(totals.total_tva)}</span>
              </div>

              <div className="flex justify-between items-center text-ink text-xl font-bold pt-2">
                <span className="font-sans">{lang === 'ar' ? 'المبلغ الإجمالي' : 'Total TTC'}</span>
                <span className="text-accent">{formatCurrency(totals.total)}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Fixed Save Bar */}
        <div className="fixed bottom-0 left-0 right-0 lg:right-[240px] bg-surface border-t border-border p-4 px-6 flex justify-end gap-4 z-30 shadow-[0_-4px_16px_rgba(0,0,0,0.05)]">
           <Button 
             type="button" 
             variant="ghost" 
             onClick={handleSubmit((data) => onSubmit(data, 'draft'))}
             disabled={createInvoice.isPending}
             className="gap-2"
           >
             <Save className="w-4 h-4" />
             {lang === 'ar' ? 'حفظ كمسودة' : 'Enregistrer'}
           </Button>
           <Button 
             type="button" 
             onClick={handleSubmit((data) => onSubmit(data, 'sent'))}
             isLoading={createInvoice.isPending}
             className="gap-2 px-8"
           >
             <Send className="w-4 h-4" />
             {lang === 'ar' ? 'حفظ وإرسال' : 'Valider & Envoyer'}
           </Button>
        </div>
      </form>
    </div>
  )
}
