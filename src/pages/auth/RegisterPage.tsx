import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Min 8'),
  confirm: z.string(),
}).refine((data) => data.password === data.confirm, {
  message: "Passwords don't match",
  path: ["confirm"],
})

type RegisterFormInputs = z.infer<typeof registerSchema>

function PasswordStrengthBar({ password }: { password?: string }) {
  const { i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  
  if (!password) return null

  let strength = 0
  if (password.length > 5) strength += 1
  if (password.length >= 8) strength += 1
  if (/[A-Z]/.test(password)) strength += 1
  if (/[0-9]/.test(password)) strength += 1
  if (/[^A-Za-z0-9]/.test(password)) strength += 1

  const percent = Math.min((strength / 5) * 100, 100)
  
  let label = ''
  let color = 'bg-danger'
  if (strength <= 2) {
    label = lang === 'ar' ? 'ضعيفة' : 'Faible'
    color = 'bg-danger'
  } else if (strength <= 3) {
    label = lang === 'ar' ? 'متوسطة' : 'Moyenne'
    color = 'bg-warning'
  } else {
    label = lang === 'ar' ? 'قوية' : 'Forte'
    color = 'bg-success'
  }

  return (
    <div className="mt-2 text-xs">
      <div className="flex justify-between text-muted mb-1">
        <span>{lang === 'ar' ? 'قوة كلمة المرور' : 'Force du mot de passe'}</span>
        <span className="font-medium">{label}</span>
      </div>
      <div className="h-1.5 w-full bg-border rounded-full overflow-hidden flex">
        <div 
          className={cn('h-full transition-all duration-300', color)} 
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

export default function RegisterPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { register: signUp } = useAuthStore()
  const navigate = useNavigate()
  
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
  })

  const passwordValue = watch('password')

  const onSubmit = async (data: RegisterFormInputs) => {
    setIsLoading(true)
    setError(null)
    try {
      await signUp(data.email, data.password)
      navigate(ROUTES.onboarding, { replace: true })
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
          <p className="text-muted">{t('auth.createAccount')}</p>
        </div>

        <Card className="animate-fade-in" style={{ animationDelay: '50ms' }}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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

            <div>
              <div className="relative">
                <Input
                  label={t('auth.password')}
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  className="text-left"
                  {...register('password')}
                  error={errors.password?.message ? t('errors.passwordMin') : undefined}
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
              <PasswordStrengthBar password={passwordValue} />
            </div>

            <Input
              label={t('auth.confirmPassword')}
              type={showPassword ? 'text' : 'password'}
              dir="ltr"
              className="text-left"
              {...register('confirm')}
              error={errors.confirm?.message ? t('errors.passwordMismatch') : undefined}
            />

            <Button
              type="submit"
              className="w-full py-2.5 text-base mt-2"
              isLoading={isLoading}
            >
              {t('auth.registerBtn')}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted">
            {t('auth.hasAccount')}{' '}
            <Link
              to={ROUTES.login}
              className="font-medium text-accent hover:text-accent-hover transition-colors"
            >
              {t('auth.loginBtn')}
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
