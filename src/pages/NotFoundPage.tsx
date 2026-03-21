import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/router'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-8xl font-mono font-bold text-accent mb-4">404</h1>
      <h2 className="text-2xl font-heading font-bold text-ink mb-2">
        الصفحة غير موجودة
      </h2>
      <p className="text-muted mb-8 text-[15px]">
        Page introuvable
      </p>
      
      <Link to={ROUTES.dashboard}>
        <Button size="lg">عودة إلى لوحة التحكم</Button>
      </Link>
    </div>
  )
}
