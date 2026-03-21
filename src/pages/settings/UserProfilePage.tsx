import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Save, User, Globe, Lock } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { ROUTES } from '@/router'
import { supabase } from '@/lib/supabase'

import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function UserProfilePage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { user } = useAuthStore()

  const [isLoading, setIsLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [language, setLanguage] = useState(lang)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleSaveLanguage = () => {
    i18n.changeLanguage(language)
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    setSuccessMsg(language === 'ar' ? 'تم تغيير اللغة بنجاح' : 'Langue changée avec succès')
    setTimeout(() => setSuccessMsg(null), 3000)
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password || password !== confirmPassword) {
      setErrorMsg(lang === 'ar' ? 'كلمات المرور غير متطابقة' : 'Les mots de passe ne correspondent pas')
      return
    }

    setIsLoading(true)
    setErrorMsg(null)
    setSuccessMsg(null)

    try {
      const { error } = await supabase.auth.updateUser({
        password: password
      })
      
      if (error) throw error
      
      setSuccessMsg(lang === 'ar' ? 'تم تحديث كلمة المرور بنجاح' : 'Mot de passe mis à jour')
      setPassword('')
      setConfirmPassword('')
      setTimeout(() => setSuccessMsg(null), 3000)
    } catch (err: any) {
      setErrorMsg(err.message || 'Error')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto pb-12 animate-fade-in">
      <div className="mb-6">
        <Link to={ROUTES.settings} className="text-sm font-medium text-muted hover:text-ink flex items-center gap-2 w-max">
          {lang === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          {lang === 'ar' ? 'العودة للإعدادات' : 'Retour'}
        </Link>
      </div>

      <PageHeader 
        title={lang === 'ar' ? 'الملف الشخصي' : 'Profil utilisateur'} 
      />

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

      <div className="space-y-6 mt-6">
        {/* Account Info */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2 border-b border-border pb-2">
            <User className="w-5 h-5 text-accent" />
            {lang === 'ar' ? 'بيانات الحساب' : 'Données du compte'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label={lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
              value={user?.email || ''}
              disabled
              dir="ltr"
              className="text-left bg-bg"
            />
            {user?.phone && (
              <Input
                label={lang === 'ar' ? 'الهاتف' : 'Téléphone'}
                value={user.phone}
                disabled
                dir="ltr"
                className="text-left bg-bg"
              />
            )}
          </div>
          <p className="text-xs text-muted mt-4">
            {lang === 'ar' ? 'لتغيير البريد الإلكتروني، يرجى التواصل مع الدعم الفني.' : 'Pour changer votre email, contactez le support.'}
          </p>
        </Card>

        {/* Preferences */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2 border-b border-border pb-2">
            <Globe className="w-5 h-5 text-accent" />
            {lang === 'ar' ? 'تفضيلات النظام' : 'Préférences système'}
          </h3>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
             <div className="flex-1 w-full">
               <Select
                 label={lang === 'ar' ? 'لغة الواجهة الرئيسية' : 'Langue de l\'interface'}
                 value={language}
                 onChange={(e) => setLanguage(e.target.value as 'ar' | 'fr')}
               >
                 <option value="ar">العربية (Arabic)</option>
                 <option value="fr">Français (French)</option>
               </Select>
             </div>
             <Button variant="secondary" onClick={handleSaveLanguage} className="mb-[2px]">
               {lang === 'ar' ? 'تطبيق اللغة' : 'Appliquer la langue'}
             </Button>
          </div>
        </Card>

        {/* Security / Password */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2 border-b border-border pb-2">
            <Lock className="w-5 h-5 text-accent" />
            {lang === 'ar' ? 'تغيير كلمة المرور' : 'Changer le mot de passe'}
          </h3>
          <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-sm">
             <Input
               type="password"
               label={lang === 'ar' ? 'كلمة المرور الجديدة' : 'Nouveau mot de passe'}
               value={password}
               onChange={e => setPassword(e.target.value)}
             />
             <Input
               type="password"
               label={lang === 'ar' ? 'تأكيد كلمة المرور' : 'Confirmer le mot de passe'}
               value={confirmPassword}
               onChange={e => setConfirmPassword(e.target.value)}
             />
             <Button type="submit" isLoading={isLoading} disabled={!password}>
               {lang === 'ar' ? 'تحديث كلمة المرور' : 'Mettre à jour'}
             </Button>
          </form>
        </Card>
      </div>

    </div>
  )
}
