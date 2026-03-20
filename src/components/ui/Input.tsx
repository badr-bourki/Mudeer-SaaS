import React from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  labelFr?: string
  error?: string
  helpText?: string
  leftIcon?: React.ReactNode
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { label, labelFr, error, helpText, leftIcon, className, id, ...props },
    ref,
  ) {
    const inputId = id ?? label?.toLowerCase().replace(/\s/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="form-label" htmlFor={inputId}>
            {label}
            {labelFr && <span className="fr">/ {labelFr}</span>}
          </label>
        )}
        <div style={{ position: 'relative' }}>
          {leftIcon && (
            <span
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--muted)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {leftIcon}
            </span>
          )}
          <input
            id={inputId}
            ref={ref}
            className={cn('form-input', error && 'error', className)}
            style={leftIcon ? { paddingRight: '40px' } : undefined}
            {...props}
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        {helpText && !error && (
          <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '2px' }}>
            {helpText}
          </p>
        )}
      </div>
    )
  },
)

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  labelFr?: string
  error?: string
  children: React.ReactNode
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    { label, labelFr, error, className, id, children, ...props },
    ref,
  ) {
    const selectId = id ?? label?.toLowerCase().replace(/\s/g, '-')
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="form-label" htmlFor={selectId}>
            {label}
            {labelFr && <span className="fr">/ {labelFr}</span>}
          </label>
        )}
        <select
          id={selectId}
          ref={ref}
          className={cn('form-input', error && 'error', className)}
          {...props}
        >
          {children}
        </select>
        {error && <p className="form-error">{error}</p>}
      </div>
    )
  },
)

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  labelFr?: string
  error?: string
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ label, labelFr, error, className, id, ...props }, ref) {
    const textareaId = id ?? label?.toLowerCase().replace(/\s/g, '-')
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="form-label" htmlFor={textareaId}>
            {label}
            {labelFr && <span className="fr">/ {labelFr}</span>}
          </label>
        )}
        <textarea
          id={textareaId}
          ref={ref}
          className={cn('form-input', error && 'error', className)}
          rows={3}
          {...props}
        />
        {error && <p className="form-error">{error}</p>}
      </div>
    )
  },
)
