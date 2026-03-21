import React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { X, Save } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'
import { useAuthStore } from '@/stores/authStore'
import { parseSupabaseError, getBilingualMessage } from '@/lib/errors'
import { useProductsStore, useCreateProduct, useUpdateProduct } from '@/store/productsStore'

import { Input, Select, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

const productSchema = z.object({
  name: z.string().min(1, 'Required'),
  name_fr: z.string().optional(),
  description: z.string().optional(),
  unit_price: z.coerce.number().min(0),
  tva_rate: z.coerce.number().refine(val => [0, 7, 10, 14, 20].includes(val)),
  category: z.enum(['product', 'service']),
  unit: z.string().optional(),
})

type ProductInputs = z.infer<typeof productSchema>

export function ProductForm() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  
  const { isDrawerOpen, closeDrawer, selectedProduct } = useProductsStore()
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductInputs>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      name_fr: '',
      description: '',
      unit_price: 0,
      tva_rate: 20,
      category: 'product',
      unit: '',
    }
  })

  // Reset form when modal opens/closes or product changes
  React.useEffect(() => {
    if (selectedProduct) {
      reset({
        name: selectedProduct.name,
        name_fr: selectedProduct.name_fr || '',
        description: selectedProduct.description || '',
        unit_price: selectedProduct.unit_price,
        tva_rate: selectedProduct.tva_rate,
        category: (selectedProduct.category as any) || 'product',
        unit: selectedProduct.unit || '',
      })
    } else {
      reset({
        name: '', name_fr: '', description: '', unit_price: 0, tva_rate: 20, category: 'product', unit: ''
      })
    }
  }, [selectedProduct, isDrawerOpen, reset])

  const [formError, setFormError] = React.useState<string | null>(null)

  const onSubmit = async (data: ProductInputs) => {
    if (!company) return
    setFormError(null)

    try {
      if (selectedProduct) {
        await updateProduct.mutateAsync({
          id: selectedProduct.id,
          ...data,
          tva_rate: data.tva_rate as any,
        })
      } else {
        await createProduct.mutateAsync({
          company_id: company.id,
          ...data,
          tva_rate: data.tva_rate as any,
          is_active: true,
        })
      }
      closeDrawer()
    } catch (error) {
      setFormError(getBilingualMessage(parseSupabaseError(error), lang))
    }
  }

  const isLoading = createProduct.isPending || updateProduct.isPending

  return (
    <>
      <div 
        className={cn(
          "fixed inset-0 bg-ink/20 z-40 transition-opacity",
          isDrawerOpen ? "opacity-100 visible" : "opacity-0 invisible"
        )} 
        onClick={closeDrawer} 
      />
      
      {/* Drawer slides from left on RTL layouts (right logically, but right edge in LTR = left edge in RTL)
          Actually, let's anchor it simply to the "start" of the reading direction. 
          For dir="rtl", "start" is right. Wait, Prompt 05 says "Slide-over from left (since RTL, so from left edge)":
          So it slides from the left side of the screen.
       */}
      <div 
        className={cn(
          "fixed top-0 bottom-0 left-0 w-full sm:w-[500px] bg-surface border-r border-border z-50 transition-transform duration-300 flex flex-col shadow-2xl",
          !isDrawerOpen && "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-bold text-ink">
            {selectedProduct 
              ? (lang === 'ar' ? 'تعديل المنتج' : 'Modifier le produit')
              : t('products.addBtn', { defaultValue: 'إضافة منتج' })}
          </h2>
          <button onClick={closeDrawer} className="p-2 -mr-2 text-muted hover:text-ink hover:bg-bg rounded-md">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="product-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {formError && (
              <div className="bg-danger/10 text-danger text-[13px] font-medium p-3 rounded-md">
                {formError}
              </div>
            )}

            <Select
              label={lang === 'ar' ? 'النوع' : 'Type'}
              {...register('category')}
              error={errors.category?.message}
            >
              <option value="product">{lang === 'ar' ? 'منتج ملموس (Product)' : 'Produit (Physique)'}</option>
              <option value="service">{lang === 'ar' ? 'خدمة (Service)' : 'Service (Immatériel)'}</option>
            </Select>

            <Input
              label={lang === 'ar' ? 'اسم المنتج / الخدمة' : 'Nom du produit/service'}
              {...register('name')}
              error={errors.name?.message ? t('errors.required') : undefined}
              required
            />
            
            <Input
              label={lang === 'ar' ? 'الاسم بالفرنسية (للفواتير المزدوجة)' : 'Nom en français (Factures bilingues)'}
              {...register('name_fr')}
              dir="ltr"
              className="text-left"
            />
            
            <Textarea
              label={lang === 'ar' ? 'وصف إضافي' : 'Description optionnelle'}
              {...register('description')}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                type="number"
                step="0.01"
                min="0"
                label={lang === 'ar' ? 'سعر الوحدة (درهم بدون ضريبة)' : 'Prix unitaire (DH HT)'}
                {...register('unit_price')}
                error={errors.unit_price?.message ? t('errors.invalidAmount') : undefined}
                required
              />
              
              <Select
                label={lang === 'ar' ? 'الضريبة الحالية (TVA)' : 'Taux de TVA'}
                {...register('tva_rate')}
                error={errors.tva_rate?.message}
              >
                <option value="20">20%</option>
                <option value="14">14%</option>
                <option value="10">10%</option>
                <option value="7">7%</option>
                <option value="0">0%</option>
              </Select>
            </div>
          </form>
        </div>

        <div className="p-6 border-t border-border bg-bg flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={closeDrawer} disabled={isLoading}>
            {t('btn.cancel')}
          </Button>
          <Button type="submit" form="product-form" isLoading={isLoading} className="gap-2">
            <Save className="w-4 h-4" />
            {t('btn.save')}
          </Button>
        </div>
      </div>
    </>
  )
}
