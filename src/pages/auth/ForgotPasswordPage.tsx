import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useT, switchLang } from '@/i18n'
import { ROUTES } from '@/router'
import { parseSupabaseError, getBilingualMessage } from '@/lib/errors'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ArrowRight, CheckCircle2 } from 'lucide-react'

export default function ForgotPasswordPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    
    setIsLoading(true)
    setError(null)
    
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}${ROUTES.login}?reset=true`,
      })
      if (resetError) throw resetError
      setSuccess(true)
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
        className="absolute top-6 right-6 px-3 py-1.5 rounded-full text-xs font-bold bg-surface border border-border hover:bg-bg transition-colors uppercase"
      >
        {lang === 'ar' ? 'FR' : 'عربي'}
      </button>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-heading font-extrabold text-ink tracking-tight mb-2">
            مدير<span className="text-accent">.</span>
          </h1>
          <p className="text-muted">{t('auth.forgotPassword')}</p>
        </div>

        <Card>
          {success ? (
            <div className="text-center py-6">
              <div className="flex justify-center mb-4">
                <CheckCircle2 className="w-12 h-12 text-success" />
              </div>
              <h3 className="text-lg font-bold text-ink mb-2">
                {lang === 'ar' ? 'راجع بريدك الإلكتروني' : 'Vérifiez votre boîte mail'}
              </h3>
              <p className="text-muted text-sm mb-6">
                {lang === 'ar' 
                  ? 'لقد أرسلنا رابطاً لإعادة تعيين كلمة المرور إلى بريدك الإلكتروني.'
                  : 'Nous avons envoyé un lien de réinitialisation à votre adresse e-mail.'}
              </p>
              <Link to={ROUTES.login}>
                <Button className="w-full" variant="secondary">
                  {t('btn.back')}
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-danger/10 text-danger text-sm p-3 rounded-md">
                  {error}
                </div>
              )}

              <Input
                type="email"
                label={t('auth.email')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                dir="ltr"
                className="text-left"
              />

              <Button type="submit" className="w-full" isLoading={isLoading} disabled={!email}>
                {lang === 'ar' ? 'إرسال الرابط' : 'Envoyer le lien'}
              </Button>

              <div className="text-center pt-2">
                <Link
                  to={ROUTES.login}
                  className="text-sm font-medium text-muted hover:text-ink flex items-center justify-center gap-2"
                >
                  <ArrowRight className="w-4 h-4" />
                  {t('btn.back')}
                </Link>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  )
}
