import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Save, Building2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { ROUTES } from '@/router'
import { parseSupabaseError, getBilingualMessage } from '@/lib/errors'

import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

const companySchema = z.object({
  name: z.string().min(1, 'Required'),
  name_fr: z.string().optional(),
  ice: z.string().min(15, 'ICE must be 15 digits').max(15),
  rc: z.string().min(1, 'Required'),
  if_num: z.string().min(1, 'Required'),
  patente: z.string().optional(),
  address: z.string().min(1, 'Required'),
  city: z.string().min(1, 'Required'),
  phone: z.string().regex(/^(06|07|05|08)\d{8}$/, 'Invalid Moroccan phone format'),
  email: z.string().email(),
  bank_name: z.string().optional(),
  iban: z.string().optional(),
})

type CompanyInputs = z.infer<typeof companySchema>

export default function CompanySettingsPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company, updateCompany } = useAuthStore()

  const [isLoading, setIsLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors } } = useForm<CompanyInputs>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: company?.name || '',
      name_fr: company?.name_fr || '',
      ice: company?.ice || '',
      rc: company?.rc || '',
      if_num: company?.if_num || '',
      patente: company?.patente || '',
      address: company?.address || '',
      city: company?.city || '',
      phone: company?.phone || '',
      email: company?.email || '',
      bank_name: company?.bank_name || '',
      iban: company?.iban || '',
    }
  })

  const onSubmit = async (data: CompanyInputs) => {
    setIsLoading(true)
    setErrorMsg(null)
    setSuccessMsg(null)
    
    try {
      await updateCompany(data)
      setSuccessMsg(lang === 'ar' ? 'تم تحديث بيانات الشركة بنجاح' : 'Informations mises à jour avec succès')
      setTimeout(() => setSuccessMsg(null), 3000)
    } catch (err) {
      setErrorMsg(getBilingualMessage(parseSupabaseError(err), lang))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-fade-in">
      <div className="mb-6">
        <Link to={ROUTES.settings} className="text-sm font-medium text-muted hover:text-ink flex items-center gap-2 w-max">
          {lang === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          {lang === 'ar' ? 'العودة للإعدادات' : 'Retour'}
        </Link>
      </div>

      <PageHeader 
        title={lang === 'ar' ? 'إعدادات الشركة' : 'Paramètres de l\'entreprise'} 
        subtitle={lang === 'ar' ? 'المعلومات القانونية وجهات الاتصال' : 'Informations légales et contacts'}
      />

      <Card className="p-6 md:p-8 mt-6">
        {successMsg && (
          <div className="bg-success/10 text-success text-sm font-medium p-4 rounded-md mb-6">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="bg-danger/10 text-danger text-sm font-medium p-4 rounded-md mb-6">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          {/* Basic Info */}
          <div>
            <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2 border-b border-border pb-2">
              <Building2 className="w-5 h-5 text-accent" />
              {lang === 'ar' ? 'البيانات الأساسية' : 'Informations générales'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label={lang === 'ar' ? 'اسم الشركة الدائم' : 'Nom de l\'entreprise'}
                {...register('name')}
                error={errors.name?.message}
              />
              <Input
                label={lang === 'ar' ? 'اسم الشركة بالفرنسية / LTR' : 'Nom en version LTR'}
                {...register('name_fr')}
                dir="ltr"
                className="text-left"
              />
              <Input
                type="email"
                label={lang === 'ar' ? 'البريد الإلكتروني للعمل' : 'Email professionnel'}
                {...register('email')}
                dir="ltr"
                className="text-left"
                error={errors.email?.message}
              />
              <Input
                label={lang === 'ar' ? 'هاتف العمل (مغربي)' : 'Téléphone (Maroc)'}
                {...register('phone')}
                dir="ltr"
                className="text-left font-mono"
                error={errors.phone?.message}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
               <Textarea
                 label={lang === 'ar' ? 'عنوان المقر الرئيسي' : 'Adresse du siège'}
                 {...register('address')}
                 className="md:col-span-2"
                 error={errors.address?.message}
               />
               <Input
                 label={lang === 'ar' ? 'المدينة' : 'Ville'}
                 {...register('city')}
                 error={errors.city?.message}
               />
            </div>
          </div>

          {/* Legal Info */}
          <div>
            <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2 border-b border-border pb-2">
              <span className="text-accent text-xl font-bold">§</span>
              {lang === 'ar' ? 'المعرفات القانونية (ضرورية للفواتير)' : 'Identifiants légaux'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="ICE (15 chiffres)"
                {...register('ice')}
                dir="ltr"
                className="text-left font-mono"
                error={errors.ice?.message}
              />
              <Input
                label="Registre du Commerce (RC)"
                {...register('rc')}
                dir="ltr"
                className="text-left font-mono"
                error={errors.rc?.message}
              />
              <Input
                label="Identifiant Fiscal (IF)"
                {...register('if_num')}
                dir="ltr"
                className="text-left font-mono"
                error={errors.if_num?.message}
              />
              <Input
                label="Taxe Pro (Patente) - Optionnel"
                {...register('patente')}
                dir="ltr"
                className="text-left font-mono"
              />
            </div>
          </div>

          {/* Bank Info */}
          <div>
            <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2 border-b border-border pb-2">
              <span className="text-accent text-xl">🏦</span>
              {lang === 'ar' ? 'التفاصيل البنكية (تظهر في أسفل الفاتورة)' : 'Coordonnées bancaires (Pied de page)'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label={lang === 'ar' ? 'اسم البنك' : 'Maison Bancaire'}
                {...register('bank_name')}
                placeholder="Ex: Attijariwafa Bank"
              />
              <Input
                label="RIB / IBAN"
                {...register('iban')}
                dir="ltr"
                className="text-left font-mono"
                placeholder="24 chiffres"
              />
            </div>
          </div>

          <div className="pt-6 flex justify-end">
            <Button type="submit" isLoading={isLoading} className="gap-2 px-8">
               <Save className="w-4 h-4" />
               {t('btn.save')}
            </Button>
          </div>

        </form>
      </Card>
    </div>
  )
}
