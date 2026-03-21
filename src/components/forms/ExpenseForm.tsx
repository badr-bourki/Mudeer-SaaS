import React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Save } from 'lucide-react'
import { useT } from '@/i18n'
import { useAuthStore } from '@/stores/authStore'
import { parseSupabaseError, getBilingualMessage } from '@/lib/errors'
import { useExpensesStore, useCreateExpense, useUpdateExpense } from '@/store/expensesStore'

import { Input, Select, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

const expenseSchema = z.object({
  category: z.string().min(1, 'Required'),
  description: z.string().min(1, 'Required'),
  amount: z.coerce.number().min(0.01, 'Must be positive'),
  date: z.string().min(1, 'Required'),
  is_recurring: z.boolean().default(false),
})

type ExpenseInputs = z.infer<typeof expenseSchema>

export function ExpenseForm() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  
  const { isModalOpen, closeModal, selectedExpense } = useExpensesStore()
  const createExpense = useCreateExpense()
  const updateExpense = useUpdateExpense()

  const defaultDate = new Date().toISOString().split('T')[0]

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ExpenseInputs>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      category: 'autre',
      description: '',
      amount: 0,
      date: defaultDate,
      is_recurring: false,
    }
  })

  // Reset form when modal opens/closes or selection changes
  React.useEffect(() => {
    if (selectedExpense) {
      reset({
        category: selectedExpense.category,
        description: selectedExpense.description,
        amount: selectedExpense.amount,
        date: selectedExpense.date,
        is_recurring: selectedExpense.is_recurring,
      })
    } else {
      reset({
        category: 'autre', description: '', amount: 0, date: defaultDate, is_recurring: false
      })
    }
  }, [selectedExpense, isModalOpen, reset, defaultDate])

  const [formError, setFormError] = React.useState<string | null>(null)

  const onSubmit = async (data: ExpenseInputs) => {
    if (!company) return
    setFormError(null)

    try {
      if (selectedExpense) {
        await updateExpense.mutateAsync({
          id: selectedExpense.id,
          ...data,
        })
      } else {
        await createExpense.mutateAsync({
          company_id: company.id,
          ...data,
        })
      }
      closeModal()
    } catch (error) {
      setFormError(getBilingualMessage(parseSupabaseError(error), lang))
    }
  }

  const isLoading = createExpense.isPending || updateExpense.isPending

  return (
    <Modal 
      isOpen={isModalOpen} 
      onClose={closeModal}
      title={selectedExpense ? (lang === 'ar' ? 'تعديل المصروف' : 'Modifier la dépense') : (lang === 'ar' ? 'إضافة مصروف جديد' : 'Nouvelle dépense')}
    >
      <form id="expense-form" onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
        {formError && (
          <div className="bg-danger/10 text-danger text-[13px] font-medium p-3 rounded-md">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            type="number"
            step="0.01"
            min="0"
            label={lang === 'ar' ? 'المبلغ (درهم)' : 'Montant (MAD)'}
            {...register('amount')}
            error={errors.amount?.message ? t('errors.invalidAmount') : undefined}
            required
            autoFocus
          />
          <Input
            type="date"
            label={lang === 'ar' ? 'التاريخ' : 'Date'}
            {...register('date')}
            error={errors.date?.message}
            required
          />
        </div>

        <Select
          label={lang === 'ar' ? 'التصنيف' : 'Catégorie'}
          {...register('category')}
          error={errors.category?.message}
        >
          <option value="loyer">{lang === 'ar' ? 'الإيجار (Loyer)' : 'Loyer'}</option>
          <option value="salaire">{lang === 'ar' ? 'الرواتب (Salaires)' : 'Salaires'}</option>
          <option value="transport">{lang === 'ar' ? 'التنقل (Transport)' : 'Transport'}</option>
          <option value="fournitures">{lang === 'ar' ? 'مستلزمات مكتبية (Fournitures)' : 'Fournitures'}</option>
          <option value="logiciel">{lang === 'ar' ? 'برمجيات واشتراكات (Logiciels)' : 'Logiciels/Abonnements'}</option>
          <option value="autre">{lang === 'ar' ? 'أخرى (Autre)' : 'Autre'}</option>
        </Select>

        <Textarea
          label={lang === 'ar' ? 'الوصف' : 'Description'}
          {...register('description')}
          error={errors.description?.message}
          required
        />

        <div className="flex items-center gap-2 mt-4">
          <input 
            type="checkbox"
            id="is_recurring"
            className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
            {...register('is_recurring')}
          />
          <label htmlFor="is_recurring" className="text-sm font-medium text-ink cursor-pointer">
            {lang === 'ar' ? 'هذا مصروف متكرر شهرياً' : 'Dépense récurrente mensuelle'}
          </label>
        </div>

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
