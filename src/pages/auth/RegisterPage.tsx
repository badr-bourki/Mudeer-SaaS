import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { ERRORS } from '@/lib/errors'
import { PLANS } from '@/types'
import { formatMAD } from '@/lib/utils'
import type { Plan } from '@/types'

const registerSchema = z
  .object({
    full_name: z.string().min(2, ERRORS.required.ar),
    company_name: z.string().min(2, ERRORS.required.ar),
    ice: z
      .string()
      .regex(/^\d{15}$/, ERRORS.ice.ar)
      .or(z.literal('')),
    rc: z.string().optional(),
    if_number: z.string().optional(),
    email: z.string().email(ERRORS.email.ar),
    password: z.string().min(8, ERRORS.passwordMin.ar),
    confirm_password: z.string(),
    plan: z.enum(['trial', 'starter', 'pro', 'business'] as const),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: ERRORS.passwordMismatch.ar,
    path: ['confirm_password'],
  })

type RegisterForm = z.infer<typeof registerSchema>

const planOrder: Plan[] = ['trial', 'starter', 'pro', 'business']

export function RegisterPage() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { plan: 'trial' },
  })

  const selectedPlan = watch('plan')

  const onSubmit = async (data: RegisterForm) => {
    setServerError('')
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          company_name: data.company_name,
          ice: data.ice,
          rc: data.rc,
          if_number: data.if_number,
          plan: data.plan,
        },
      },
    })
    if (error) {
      setServerError(error.message)
      return
    }
    navigate('/login')
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
      }}
    >
      <div style={{ width: '100%', maxWidth: '600px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M3 9h18M3 15h18M9 3v18M15 3v18" />
            </svg>
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '26px',
              fontWeight: 800,
              color: 'var(--ink)',
            }}
          >
            إنشاء حساب جديد
          </h1>
          <p style={{ color: 'var(--muted)', marginTop: '6px' }}>
            Créer un compte — التجربة المجانية 60 يوم
          </p>
        </div>

        <div className="surface-lg" style={{ padding: '32px' }}>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Personal */}
              <Input
                label="الاسم الكامل"
                labelFr="Nom complet"
                placeholder="محمد أمين"
                error={errors.full_name?.message}
                {...register('full_name')}
              />
              <Input
                label="اسم الشركة"
                labelFr="Nom de l'entreprise"
                placeholder="شركة الأفق للتجارة"
                error={errors.company_name?.message}
                {...register('company_name')}
              />

              {/* Morocco identifiers */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <Input
                  label="ICE"
                  placeholder="000000000000000"
                  helpText="15 أرقام"
                  error={errors.ice?.message}
                  {...register('ice')}
                />
                <Input
                  label="RC"
                  placeholder="12345"
                  error={errors.rc?.message}
                  {...register('rc')}
                />
                <Input
                  label="IF"
                  placeholder="67890"
                  error={errors.if_number?.message}
                  {...register('if_number')}
                />
              </div>

              {/* Auth */}
              <Input
                label="البريد الإلكتروني"
                labelFr="Adresse e-mail"
                type="email"
                autoComplete="email"
                placeholder="vous@domaine.ma"
                error={errors.email?.message}
                {...register('email')}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Input
                  label="كلمة المرور"
                  labelFr="Mot de passe"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  error={errors.password?.message}
                  {...register('password')}
                />
                <Input
                  label="تأكيد كلمة المرور"
                  labelFr="Confirmer"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  error={errors.confirm_password?.message}
                  {...register('confirm_password')}
                />
              </div>

              {/* Plan selection */}
              <div>
                <p className="form-label" style={{ marginBottom: '10px' }}>
                  الخطة <span className="fr">/ Abonnement</span>
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {planOrder.map((p) => {
                    const pd = PLANS[p]
                    const isSelected = selectedPlan === p
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setValue('plan', p)}
                        style={{
                          padding: '12px 14px',
                          borderRadius: '10px',
                          border: `2px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                          background: isSelected ? '#EEF2FF' : 'var(--surface)',
                          cursor: 'pointer',
                          textAlign: 'right',
                          transition: 'all 150ms ease',
                        }}
                      >
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '15px',
                            color: isSelected ? 'var(--accent)' : 'var(--ink)',
                          }}
                        >
                          {pd.nameAr}
                          {p === 'trial' && (
                            <span
                              style={{
                                fontSize: '11px',
                                background: '#DCFCE7',
                                color: 'var(--success)',
                                padding: '1px 6px',
                                borderRadius: '99px',
                                marginRight: '6px',
                              }}
                            >
                              60 يوم مجاناً
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                          {pd.nameFr}
                        </div>
                        <div
                          className="mono"
                          style={{
                            fontSize: '14px',
                            fontWeight: 600,
                            color: 'var(--ink)',
                            marginTop: '6px',
                          }}
                        >
                          {pd.price === 0 ? 'مجاناً / Gratuit' : `${formatMAD(pd.price)}/شهر`}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {serverError && (
                <div
                  style={{
                    padding: '12px 14px',
                    background: '#FEE2E2',
                    borderRadius: '8px',
                    color: 'var(--danger)',
                    fontSize: '14px',
                  }}
                >
                  {serverError}
                </div>
              )}

              <Button type="submit" isLoading={isSubmitting} style={{ width: '100%' }}>
                إنشاء الحساب — Créer mon compte
              </Button>
            </div>
          </form>
        </div>

        <p
          style={{
            textAlign: 'center',
            marginTop: '20px',
            color: 'var(--muted)',
            fontSize: '14px',
          }}
        >
          لديك حساب بالفعل؟{' '}
          <Link
            to="/login"
            style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}
          >
            تسجيل الدخول — Se connecter
          </Link>
        </p>
      </div>
    </div>
  )
}
