import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { ERRORS } from '@/lib/errors'
import { useAuthStore } from '@/stores/authStore'

const loginSchema = z.object({
  email: z.string().email(ERRORS.email.ar),
  password: z.string().min(8, ERRORS.passwordMin.ar),
})

type LoginForm = z.infer<typeof loginSchema>

export function LoginPage() {
  const navigate = useNavigate()
  const { setSession } = useAuthStore()
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data: LoginForm) => {
    setServerError('')
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })
    if (error) {
      setServerError(ERRORS.loginFailed.ar + ' / ' + ERRORS.loginFailed.fr)
      return
    }
    setSession(authData.session)
    navigate('/dashboard')
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div style={{ width: '100%', maxWidth: '440px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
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
              fontSize: '28px',
              fontWeight: 800,
              color: 'var(--ink)',
            }}
          >
            مرحباً بك في مدير
          </h1>
          <p style={{ color: 'var(--muted)', marginTop: '6px' }}>
            Bienvenue sur Mudeer
          </p>
        </div>

        {/* Form card */}
        <div className="surface-lg" style={{ padding: '32px' }}>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <Input
                label="البريد الإلكتروني"
                labelFr="Adresse e-mail"
                type="email"
                autoComplete="email"
                placeholder="exemple@domaine.ma"
                error={errors.email?.message}
                {...register('email')}
              />

              <Input
                label="كلمة المرور"
                labelFr="Mot de passe"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password')}
              />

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
                تسجيل الدخول — Se connecter
              </Button>
            </div>
          </form>
        </div>

        {/* Footer link */}
        <p
          style={{
            textAlign: 'center',
            marginTop: '20px',
            color: 'var(--muted)',
            fontSize: '14px',
          }}
        >
          ليس لديك حساب؟{' '}
          <Link
            to="/register"
            style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}
          >
            إنشاء حساب جديد — S'inscrire
          </Link>
        </p>
      </div>
    </div>
  )
}
