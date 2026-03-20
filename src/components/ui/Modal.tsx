import React from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  titleFr?: string
  children: React.ReactNode
  footer?: React.ReactNode
  maxWidth?: string
}

export function Modal({
  open,
  onClose,
  title,
  titleFr,
  children,
  footer,
  maxWidth = '560px',
}: ModalProps) {
  if (!open) return null

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal>
      <div
        className="modal-box"
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 700 }}>{title}</h2>
            {titleFr && (
              <p
                style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '2px' }}
              >
                {titleFr}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="btn btn-ghost btn-icon"
            aria-label="إغلاق"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="modal-body">{children}</div>

        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}
