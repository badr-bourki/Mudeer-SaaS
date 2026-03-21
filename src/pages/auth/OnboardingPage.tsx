import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useT, switchLang } from '@/i18n'
import { ROUTES } from '@/router'
import { parseSupabaseError, getBilingualMessage } from '@/lib/errors'
import { Card } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ArrowLeft, ArrowRight } from 'lucide-react'

const MOROCCAN_CITIES = [
  'الدار البيضاء', 'الرباط', 'فاس', 'مراكش', 'أكادير', 
  'طنجة', 'مكناس', 'وجدة', 'القنيطرة', 'تطوان',
  'سلا', 'آسفي', 'المحمدية', 'خريبكة', 'الجديدة',
  'بني ملال', 'الناظور', 'تازة', 'الخميسات', 'أخرى'
]

export default function OnboardingPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { createCompany, user, logout } = useAuthStore()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    name_fr: '',
    city: MOROCCAN_CITIES[0],
    phone: '',
    email: user?.email || '',
    address: '',
    ice: '',
    rc: '',
    if_num: '',
  })

  const updateForm = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const nextStep = () => {
    if (step === 1 && !formData.name) {
      setError(lang === 'ar' ? 'يرجى إدخال اسم الشركة' : "Le nom de l'entreprise est requis")
      return
    }
    if (step === 2 && !formData.phone) {
      setError(lang === 'ar' ? 'يرجى إدخال رقم الهاتف' : 'Le numéro de téléphone est requis')
      return
    }
    setError(null)
    setStep((s) => Math.min(s + 1, 3))
  }

  const prevStep = () => {
    setError(null)
    setStep((s) => Math.max(s - 1, 1))
  }

  const handleComplete = async () => {
    setIsLoading(true)
    setError(null)
    try {
      await createCompany(formData)
      navigate(ROUTES.dashboard, { replace: true })
    } catch (err) {
      setError(getBilingualMessage(parseSupabaseError(err), lang))
      setIsLoading(false)
    }
  }

  const handleSignOut = async () => {
    await logout()
    navigate(ROUTES.login)
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-4 relative">
      <button
        onClick={() => switchLang(lang === 'ar' ? 'fr' : 'ar')}
        className="absolute top-6 right-6 px-3 py-1.5 rounded-full text-xs font-bold bg-surface border border-border hover:bg-border transition-colors uppercase"
      >
        {lang === 'ar' ? 'FR' : 'عربي'}
      </button>

      <button
        onClick={handleSignOut}
        className="absolute top-6 left-6 text-sm text-muted hover:text-ink font-medium transition-colors"
      >
        {t('auth.logout')}
      </button>

      <div className="w-full max-w-lg">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-muted mb-2 px-1">
            <span>{lang === 'ar' ? 'معلومات أساسية' : 'Infos de base'}</span>
            <span>{lang === 'ar' ? 'الاتصال' : 'Contact'}</span>
            <span>{lang === 'ar' ? 'ضريبي' : 'Taxes'}</span>
          </div>
          <div className="h-2 flex border border-border bg-surface rounded-full overflow-hidden w-full">
            <div
              className="h-full bg-accent transition-all duration-300 ease-out"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        <Card className="animate-fade-in p-8">
          <h2 className="text-2xl font-heading font-bold text-ink mb-6 text-center">
            {lang === 'ar' ? 'لنقم بإعداد حساب شركتك' : 'Configurons votre compte'}
          </h2>

          {error && (
            <div className="bg-danger/10 text-danger text-[13px] font-medium p-3 rounded-md mb-6">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5 animate-slide-in">
              <Input
                label={lang === 'ar' ? 'اسم الشركة' : 'Nom de l\'entreprise'}
                name="name"
                value={formData.name}
                onChange={updateForm}
                autoFocus
                required
              />
              <Input
                label={lang === 'ar' ? 'الاسم بالفرنسية (اخياري)' : 'Nom en français (optionnel)'}
                name="name_fr"
                value={formData.name_fr}
                onChange={updateForm}
                dir="ltr"
                className="text-left"
              />
              <Select
                label={lang === 'ar' ? 'المدينة' : 'Ville'}
                name="city"
                value={formData.city}
                onChange={updateForm}
              >
                {MOROCCAN_CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-slide-in">
              <Input
                label={lang === 'ar' ? 'رقم الهاتف' : 'Numéro de téléphone'}
                name="phone"
                value={formData.phone}
                onChange={updateForm}
                dir="ltr"
                className="text-left"
                autoFocus
                required
              />
              <Input
                label={lang === 'ar' ? 'البريد الإلكتروني للبيع' : 'Email de contact'}
                type="email"
                name="email"
                value={formData.email}
                onChange={updateForm}
                dir="ltr"
                className="text-left"
              />
              <Input
                label={lang === 'ar' ? 'عنوان الشركة' : 'Adresse'}
                name="address"
                value={formData.address}
                onChange={updateForm}
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 animate-slide-in">
              <p className="text-sm text-muted mb-4 border-b border-border pb-4">
                {lang === 'ar' 
                  ? 'هذه المعلومات اختيارية الآن ويمكنك إضافتها لاحقاً من الإعدادات. ستظهر على فواتيرك.'
                  : 'Ces informations sont optionnelles. Vous pourrez les ajouter plus tard dans les paramètres.'}
              </p>
              
              <Input
                label="ICE"
                name="ice"
                value={formData.ice}
                onChange={updateForm}
                dir="ltr"
                className="text-left font-mono"
                placeholder="15 chiffres"
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="RC"
                  name="rc"
                  value={formData.rc}
                  onChange={updateForm}
                  dir="ltr"
                  className="text-left font-mono"
                />
                <Input
                  label="IF"
                  name="if_num"
                  value={formData.if_num}
                  onChange={updateForm}
                  dir="ltr"
                  className="text-left font-mono"
                />
              </div>
            </div>
          )}

          <div className="flex gap-4 mt-8 pt-4 border-t border-border">
            {step > 1 && (
              <Button
                type="button"
                variant="secondary"
                onClick={prevStep}
                className="gap-2"
                disabled={isLoading}
              >
                {lang === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                {t('btn.back')}
              </Button>
            )}

            {step < 3 ? (
              <Button
                type="button"
                onClick={nextStep}
                className="flex-1 gap-2"
              >
                {t('btn.next')}
                {lang === 'ar' ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleComplete}
                  disabled={isLoading}
                >
                  {lang === 'ar' ? 'تخطى' : 'Ignorer'}
                </Button>
                <Button
                  type="button"
                  onClick={handleComplete}
                  className="flex-1"
                  isLoading={isLoading}
                >
                  {lang === 'ar' ? 'ابدأ تجربتك المجانية' : 'Démarrer l\'essai gratuit'}
                </Button>
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
