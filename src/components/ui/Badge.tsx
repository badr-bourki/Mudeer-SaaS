import React from 'react'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'

export type BadgeVariant = 'blue' | 'green' | 'yellow' | 'red' | 'gray'

export type BadgeStatus =
  | 'paid'
  | 'pending'
  | 'draft'
  | 'late'
  | 'cancelled'
  | 'active'
  | 'inactive'
  | 'prospect'
  | 'trial'
  | 'past_due'
  | string

interface BadgeProps {
  status?: BadgeStatus
  variant?: BadgeVariant | string
  children?: React.ReactNode // Optional custom content
  className?: string
}

export function Badge({ status, variant: explicitVariant, children, className }: BadgeProps) {
  const { t } = useT()

  // Map status to variant
  let variant: string = explicitVariant || 'gray'
  let defaultLabel = ''

  if (status) {
    // We expect t() to have keys like:
    // t('status.paid'), t('status.draft'), etc.
    defaultLabel = t(`status.${status}`)

    switch (status) {
      case 'paid':
      case 'active':
        variant = 'green'
        break
      case 'pending':
        variant = 'yellow'
        defaultLabel = t('status.pending', { defaultValue: 'معلق' }) // fallback if not in dict
        break
      case 'sent': // pending is often 'sent' in invoice terms
        variant = 'blue'
        defaultLabel = t('status.sent')
        break
      case 'late':
      case 'past_due':
        variant = 'red'
        break
      case 'draft':
      case 'cancelled':
      case 'inactive':
        variant = 'gray'
        break
      case 'prospect':
        variant = 'blue'
        break
      case 'trial':
        variant = 'yellow'
        break
    }
  }

  return (
    <span className={cn('badge', `badge-${variant}`, className)}>
      {children || defaultLabel || status}
    </span>
  )
}
