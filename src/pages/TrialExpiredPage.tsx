import React from 'react'
import { Link } from 'react-router-dom'
import { ShieldAlert, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ROUTES } from '@/router'

export default function TrialExpiredPage() {
  return (
    <div className="max-w-3xl mx-auto py-12 px-4 text-center">
      <div className="flex justify-center mb-6">
        <div className="w-16 h-16 bg-danger/10 text-danger rounded-full flex items-center justify-center">
          <ShieldAlert className="w-8 h-8" />
        </div>
      </div>
      
      <h1 className="text-3xl font-heading font-bold text-ink mb-4">
        انتهت تجربتك المجانية
      </h1>
      <p className="text-muted mb-10 max-w-xl mx-auto text-[15px] leading-relaxed">
        لقد انتهت فترة الـ 60 يوم المجانية. يرجى اختيار خطة للاستمرار في استخدام مدير وإدارة فواتيرك وعملائك بدون توقف.
      </p>

      <div className="grid sm:grid-cols-3 gap-6 mb-10 text-start">
        <Card className="flex flex-col">
          <h3 className="text-lg font-bold text-ink border-b border-border pb-3 mb-4">Starter</h3>
          <div className="mb-4">
            <span className="text-3xl font-mono font-bold">59</span>
            <span className="text-muted text-sm ml-1">DH/شهر</span>
          </div>
          <ul className="space-y-3 mb-6 flex-1 text-sm text-muted">
            <li>✓ 50 عميل</li>
            <li>✓ مستخدم 1</li>
            <li>✓ دعم فني أساسي</li>
          </ul>
        </Card>

        <Card className="flex flex-col border-accent shadow-md relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-accent text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            الأكثر طلباً
          </div>
          <h3 className="text-lg font-bold text-ink border-b border-border pb-3 mb-4">Pro</h3>
          <div className="mb-4 text-accent">
            <span className="text-3xl font-mono font-bold">129</span>
            <span className="text-sm ml-1">DH/شهر</span>
          </div>
          <ul className="space-y-3 mb-6 flex-1 text-sm text-ink font-medium">
            <li>✓ عملاء غير محدود</li>
            <li>✓ 2 مستخدمين</li>
            <li>✓ تذكير عبر واتساب</li>
          </ul>
        </Card>

        <Card className="flex flex-col">
          <h3 className="text-lg font-bold text-ink border-b border-border pb-3 mb-4">Business</h3>
          <div className="mb-4">
            <span className="text-3xl font-mono font-bold">249</span>
            <span className="text-muted text-sm ml-1">DH/شهر</span>
          </div>
          <ul className="space-y-3 mb-6 flex-1 text-sm text-muted">
            <li>✓ عملاء غير محدود</li>
            <li>✓ 5 مستخدمين</li>
            <li>✓ تذكير عبر واتساب</li>
          </ul>
        </Card>
      </div>

      <Link to={ROUTES.settingsBilling}>
        <Button size="lg" className="w-full sm:w-auto min-w-[200px]">
          <CreditCard className="w-5 h-5 ml-2" />
          اشترك الآن
        </Button>
      </Link>
    </div>
  )
}
