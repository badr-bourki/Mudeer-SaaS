import React from 'react'
import { Card } from './Card'

interface KPICardProps {
  label: string
  value: string | number
  delta?: {
    value: number // % change
    trend: 'up' | 'down' | 'neutral'
  }
  subLabel?: string
  isLoading?: boolean
}

export function KPICard({ label, value, delta, subLabel, isLoading }: KPICardProps) {
  if (isLoading) {
    return (
      <Card className="kpi-card flex flex-col justify-center min-h-[140px]">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4 animate-pulse-soft" />
        <div className="h-8 bg-gray-200 rounded w-1/2 animate-pulse-soft" />
      </Card>
    )
  }

  return (
    <Card className="kpi-card flex flex-col justify-center min-h-[140px]">
      <h3 className="text-sm font-medium text-muted mb-2">{label}</h3>
      <div className="flex items-baseline gap-3">
        <span className="kpi-value">{value}</span>
        {delta && (
          <span
            className={`text-sm font-medium flex items-center gap-1 ${
              delta.trend === 'up'
                ? 'text-success'
                : delta.trend === 'down'
                ? 'text-danger'
                : 'text-muted'
            }`}
          >
            {delta.trend === 'up' && '↑'}
            {delta.trend === 'down' && '↓'}
            {delta.value}%
          </span>
        )}
      </div>
      {subLabel && <p className="text-xs text-muted mt-2">{subLabel}</p>}
    </Card>
  )
}
