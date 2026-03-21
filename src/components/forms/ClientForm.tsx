import React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Save } from 'lucide-react'
import { useT } from '@/i18n'
import { useAuthStore } from '@/stores/authStore'
import { parseSupabaseError, getBilingualMessage } from '@/lib/errors'
import { useClientsStore, useCreateClient, useUpdateClient } from '@/store/clientsStore'

import { Input, Select, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

const clientSchema = z.object({
  name: z.string().min(1, 'Required'),
  name_fr: z.string().optional(),
  ice: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: z.string().optional(),
  city: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(['active', 'prospect']),
})

type ClientInputs = z.infer<typeof clientSchema>

export function ClientForm() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  
  const { isModalOpen, closeModal, selectedClient } = useClientsStore()
  const createClient = useCreateClient()
  const updateClient = useUpdateClient()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ClientInputs>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: '',
      name_fr: '',
      ice: '',
      phone: '',
      email: '',
      address: '',
      city: '',
      notes: '',
      status: 'active',
    }
  })

  // Reset form when modal opens/closes or client changes
  React.useEffect(() => {
    if (selectedClient) {
      reset({
        name: selectedClient.name,
        name_fr: selectedClient.name_fr || '',
        ice: selectedClient.ice || '',
        phone: selectedClient.phone || '',
        email: selectedClient.email || '',
        address: selectedClient.address || '',
        city: selectedClient.city || '',
        notes: selectedClient.notes || '',
        status: (selectedClient.status as any) || 'active',
      })
    } else {
      reset({
        name: '', name_fr: '', ice: '', phone: '', email: '', address: '', city: '', notes: '', status: 'active'
      })
    }
  }, [selectedClient, isModalOpen, reset])

  const [formError, setFormError] = React.useState<string | null>(null)

  const onSubmit = async (data: ClientInputs) => {
    if (!company) return
    setFormError(null)

    try {
      if (selectedClient) {
        await updateClient.mutateAsync({
          id: selectedClient.id,
          ...data,
          status: data.status as any,
        })
      } else {
        await createClient.mutateAsync({
          company_id: company.id,
          ...data,
          status: data.status as any,
        })
      }
      closeModal()
    } catch (error) {
      setFormError(getBilingualMessage(parseSupabaseError(error), lang))
    }
  }

  const isLoading = createClient.isPending || updateClient.isPending

  return (
    <Modal 
      isOpen={isModalOpen} 
      onClose={closeModal}
      title={selectedClient ? (lang === 'ar' ? 'تعديل بيانات العميل' : 'Modifier le client') : (lang === 'ar' ? 'إضافة عميل جديد' : 'Nouveau client')}
    >
      <form id="client-form" onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
        {formError && (
          <div className="bg-danger/10 text-danger text-[13px] font-medium p-3 rounded-md">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label={lang === 'ar' ? 'اسم العميل / الشركة' : 'Nom du client'}
            {...register('name')}
            error={errors.name?.message ? t('errors.required') : undefined}
            required
            autoFocus
          />
          <Input
             label={lang === 'ar' ? 'الاسم بالفرنسية (للفواتير)' : 'Nom en français'}
             {...register('name_fr')}
             dir="ltr"
             className="text-left"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="ICE"
            {...register('ice')}
            dir="ltr"
            className="text-left font-mono"
            placeholder="15 chiffres (Optionnel)"
            error={errors.ice?.message}
          />
          <Select
            label={lang === 'ar' ? 'الحالة' : 'Statut'}
            {...register('status')}
            error={errors.status?.message}
          >
            <option value="active">{lang === 'ar' ? 'مفعل (Active)' : 'Actif'}</option>
            <option value="prospect">{lang === 'ar' ? 'محتمل (Prospect)' : 'Prospect'}</option>
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
             label={lang === 'ar' ? 'رقم الهاتف' : 'Téléphone'}
             {...register('phone')}
             dir="ltr"
             className="text-left"
          />
          <Input
             label={lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
             type="email"
             {...register('email')}
             dir="ltr"
             className="text-left"
             error={errors.email?.message ? (lang === 'ar' ? 'بريد غير صالح' : 'Email invalide') : undefined}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           <Input
             label={lang === 'ar' ? 'العنوان' : 'Adresse'}
             {...register('address')}
             className="md:col-span-2"
           />
           <Input
             label={lang === 'ar' ? 'المدينة' : 'Ville'}
             {...register('city')}
             className="md:col-span-2"
           />
        </div>

        <Textarea
          label={lang === 'ar' ? 'ملاحظات إضافية' : 'Notes'}
          {...register('notes')}
        />

        <div className="pt-4 flex justify-end gap-3 border-t border-border mt-6">
          <Button type="button" variant="ghost" onClick={closeModal} disabled={isLoading}>
            {t('btn.cancel')}
          </Button>
          <Button type="submit" isLoading={isLoading} className="gap-2">
            <Save className="w-4 h-4" />
            {t('btn.save')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
