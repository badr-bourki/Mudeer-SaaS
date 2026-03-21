import React from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'surface p-6', // Uses .surface class from index.css (border, shadow-sm)
        className
      )}
      style={{ padding: '24px' }}
      {...props}
    >
      {children}
    </div>
  )
}
