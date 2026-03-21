import React from 'react'

interface EmptyStateProps {
  icon?: string // emoji
  iconNode?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}

export function EmptyState({
  icon,
  iconNode,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div
      className="empty-state"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '64px 24px',
        textAlign: 'center',
        background: 'var(--surface)',
        border: '1px dashed var(--border)',
        borderRadius: 'var(--radius-lg)',
        margin: '20px 0',
      }}
    >
      {iconNode ? (
        <div style={{ marginBottom: '16px', color: 'var(--muted)' }}>
          {iconNode}
        </div>
      ) : icon ? (
        <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.8 }}>
          {icon}
        </div>
      ) : null}
      
      <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--ink)' }}>
        {title}
      </h3>
      
      {description && (
        <p style={{ marginTop: '8px', color: 'var(--muted)', maxWidth: '400px' }}>
          {description}
        </p>
      )}
      
      {action && (
        <div style={{ marginTop: '24px' }}>
          {action}
        </div>
      )}
    </div>
  )
}
