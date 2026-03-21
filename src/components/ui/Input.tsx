import React from 'react'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'
import type { BilingualError } from '@/types'
import { getBilingualMessage } from '@/lib/errors'

type ErrorProp = string | BilingualError

interface CommonProps {
  label?: string
  labelFr?: string
  error?: ErrorProp
  helpText?: string
}

function renderError(error: ErrorProp | undefined, lang: 'ar' | 'fr') {
  if (!error) return null
  const message = typeof error === 'string' ? error : getBilingualMessage(error, lang)
  return <p className="form-error">{message}</p>
}

// ── Input ─────────────────────────────────────────────────────────

interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    CommonProps {
  leftIcon?: React.ReactNode
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { label, labelFr, error, helpText, leftIcon, className, id, type, ...props },
    ref,
  ) {
    const { i18n } = useT()
    const lang = i18n.language as 'ar' | 'fr'
    const inputId = id ?? label?.toLowerCase().replace(/\s/g, '-')
    const isNumber = type === 'number'

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="form-label" htmlFor={inputId}>
            {label}
            {labelFr && <span className="fr">/ {labelFr}</span>}
          </label>
        )}
        <div className="relative w-full">
          {leftIcon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted flex items-center">
              {leftIcon}
            </span>
          )}
          <input
            id={inputId}
            ref={ref}
            type={type}
            className={cn(
              'form-input',
              error && 'error',
              isNumber && 'text-left font-mono',
              className,
            )}
            dir={isNumber ? 'ltr' : 'rtl'}
            style={leftIcon ? { paddingLeft: '40px' } : undefined}
            {...props}
          />
        </div>
        {renderError(error, lang)}
        {helpText && !error && (
          <p className="text-[13px] text-muted mt-0.5">{helpText}</p>
        )}
      </div>
    )
  },
)

// ── Select ────────────────────────────────────────────────────────

interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement>,
    CommonProps {
  children: React.ReactNode
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    { label, labelFr, error, helpText, className, id, children, ...props },
    ref,
  ) {
    const { i18n } = useT()
    const lang = i18n.language as 'ar' | 'fr'
    const selectId = id ?? label?.toLowerCase().replace(/\s/g, '-')

    return (
      <div className="flex flex-col gap-1.5 w-full">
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
        {renderError(error, lang)}
        {helpText && !error && (
          <p className="text-[13px] text-muted mt-0.5">{helpText}</p>
        )}
      </div>
    )
  },
)

// ── Textarea ──────────────────────────────────────────────────────

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    CommonProps {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { label, labelFr, error, helpText, className, id, ...props },
    ref,
  ) {
    const { i18n } = useT()
    const lang = i18n.language as 'ar' | 'fr'
    const textareaId = id ?? label?.toLowerCase().replace(/\s/g, '-')

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="form-label" htmlFor={textareaId}>
            {label}
            {labelFr && <span className="fr">/ {labelFr}</span>}
          </label>
        )}
        <textarea
          id={textareaId}
          ref={ref}
          className={cn('form-input min-h-[80px]', error && 'error', className)}
          rows={3}
          {...props}
        />
        {renderError(error, lang)}
        {helpText && !error && (
          <p className="text-[13px] text-muted mt-0.5">{helpText}</p>
        )}
      </div>
    )
  },
)
