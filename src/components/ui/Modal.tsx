import React, { useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  className?: string
}

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <>
      <div 
        className="fixed inset-0 bg-ink/30 z-[60] transition-opacity backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 pointer-events-none">
        <div 
          className={cn(
            "bg-surface rounded-[var(--radius-lg)] shadow-[var(--shadow-md)] w-full w-max-[500px] pointer-events-auto flex flex-col max-h-[90vh] animate-slide-in",
            className
          )}
          style={{ maxWidth: 'min(100%, 550px)' }}
        >
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h2 className="text-xl font-bold text-ink">{title}</h2>
            <button 
              onClick={onClose} 
              className="p-1.5 -mr-1.5 text-muted hover:text-ink hover:bg-bg rounded-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </>
  )
}
