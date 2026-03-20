import { cn } from '@/lib/utils'

export type BadgeVariant = 'blue' | 'green' | 'yellow' | 'red' | 'gray'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

export function Badge({
  children,
  variant = 'gray',
  className,
}: BadgeProps) {
  return (
    <span className={cn('badge', `badge-${variant}`, className)}>
      {children}
    </span>
  )
}

// Invoice status → badge variant mapping
export function invoiceStatusBadge(status: string): {
  label: string
  labelFr: string
  variant: BadgeVariant
} {
  switch (status) {
    case 'paid':
      return { label: 'مدفوعة', labelFr: 'Payée', variant: 'green' }
    case 'sent':
      return { label: 'مرسلة', labelFr: 'Envoyée', variant: 'blue' }
    case 'overdue':
      return { label: 'متأخرة', labelFr: 'En retard', variant: 'red' }
    case 'cancelled':
      return { label: 'ملغاة', labelFr: 'Annulée', variant: 'gray' }
    default:
      return { label: 'مسودة', labelFr: 'Brouillon', variant: 'yellow' }
  }
}

export function quoteStatusBadge(status: string): {
  label: string
  labelFr: string
  variant: BadgeVariant
} {
  switch (status) {
    case 'accepted':
      return { label: 'مقبول', labelFr: 'Accepté', variant: 'green' }
    case 'sent':
      return { label: 'مرسل', labelFr: 'Envoyé', variant: 'blue' }
    case 'rejected':
      return { label: 'مرفوض', labelFr: 'Refusé', variant: 'red' }
    case 'expired':
      return { label: 'منتهي', labelFr: 'Expiré', variant: 'gray' }
    default:
      return { label: 'مسودة', labelFr: 'Brouillon', variant: 'yellow' }
  }
}
