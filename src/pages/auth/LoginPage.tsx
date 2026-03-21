import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuthStore } from '@/stores/authStore'
import { useT, switchLang } from '@/i18n'
import { ROUTES } from '@/router'
import { parseSupabaseError, getBilingualMessage } from '@/lib/errors'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Eye, EyeOff, Gift } from 'lucide-react'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'Required'),
  remember: z.boolean().optional(),
})

type LoginFormInputs = z.infer<typeof loginSchema>

export default function LoginPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { login } = useAuthStore()
  
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormInputs) => {
    setIsLoading(true)
    setError(null)
    try {
      await login(data.email, data.password)
      // ProtectedRoute will redirect to /dashboard or /onboarding automatically
    } catch (err) {
      setError(getBilingualMessage(parseSupabaseError(err), lang))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-4 relative">
      <button
        onClick={() => switchLang(lang === 'ar' ? 'fr' : 'ar')}
        className="absolute top-6 right-6 sm:top-8 sm:right-8 px-3 py-1.5 rounded-full text-xs font-bold bg-surface border border-border hover:bg-border transition-colors uppercase"
      >
        {lang === 'ar' ? 'FR' : 'عربي'}
      </button>

      <div className="w-full max-w-md">
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-4xl font-heading font-extrabold text-ink tracking-tight mb-2">
            مدير<span className="text-accent">.</span>
          </h1>
          <p className="text-muted">{t('app.tagline')}</p>
        </div>

        <div className="bg-success/10 text-success border border-success/20 rounded-md p-3 flex items-center justify-center gap-2 mb-6 font-medium text-sm animate-fade-in">
          <Gift className="w-4 h-4" />
          <span>{lang === 'ar' ? 'شهران مجانيان — بدون بطاقة بنكية' : '2 mois gratuits — Aucune carte requise'}</span>
        </div>

        <Card className="animate-fade-in" style={{ animationDelay: '50ms' }}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <div className="bg-danger/10 text-danger text-[13px] font-medium p-3 rounded-md">
                {error}
              </div>
            )}

            <Input
              label={t('auth.email')}
              type="email"
              dir="ltr"
              className="text-left"
              {...register('email')}
              error={errors.email?.message ? t('errors.email') : undefined}
            />

            <div className="relative">
              <Input
                label={t('auth.password')}
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                className="text-left"
                {...register('password')}
                error={errors.password?.message ? t('errors.required') : undefined}
              />
              <button
                type="button"
                className="absolute left-3 top-[34px] p-1 text-muted hover:text-ink transition-colors"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded border-border text-accent focus:ring-accent"
                  {...register('remember')}
                />
                <span className="text-sm text-ink font-medium">
                  {lang === 'ar' ? 'تذكرني' : 'Se souvenir de moi'}
                </span>
              </label>

              <Link
                to={ROUTES.forgotPassword}
                className="text-sm font-medium text-accent hover:text-accent-hover transition-colors"
              >
                {t('auth.forgotPassword')}
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full py-2.5 text-base"
              isLoading={isLoading}
            >
              {t('auth.loginBtn')}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted">
            {t('auth.noAccount')}{' '}
            <Link
              to={ROUTES.register}
              className="font-medium text-accent hover:text-accent-hover transition-colors"
            >
              {t('auth.createAccount')}
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
