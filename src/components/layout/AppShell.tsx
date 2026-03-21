import React from 'react'
import { Sidebar } from './Sidebar'
import { ToastContainer } from '@/components/ui/Toast'
import { useUIStore } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'

interface AppShellProps {
  children: React.ReactNode
  pageTitle?: string
  pageTitleFr?: string
  actions?: React.ReactNode
}

export function AppShell({
  children,
  pageTitle,
  pageTitleFr,
  actions,
}: AppShellProps) {
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const { user } = useAuthStore()

  return (
    <div style={{ direction: 'rtl' }}>
      {/* Sidebar */}
      <Sidebar />

      {/* Topbar */}
      <header
        className="topbar"
        style={{
          right: sidebarCollapsed ? 0 : 'var(--sidebar-w)',
          transition: 'right 250ms ease',
        }}
      >
        {/* Hamburger / toggle */}
        <button
          className="btn btn-ghost btn-icon"
          onClick={toggleSidebar}
          aria-label="قائمة التنقل"
          style={{ flexShrink: 0 }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        {/* Page title */}
        {pageTitle && (
          <div style={{ flex: 1 }}>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '18px',
                fontWeight: 700,
                color: 'var(--ink)',
                lineHeight: 1,
              }}
            >
              {pageTitle}
            </h2>
            {pageTitleFr && (
              <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                {pageTitleFr}
              </p>
            )}
          </div>
        )}

        {/* Spacer */}
        {!pageTitle && <div style={{ flex: 1 }} />}

        {/* Actions slot */}
        {actions && <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>{actions}</div>}

        {/* User avatar */}
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'var(--accent)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-heading)',
            fontWeight: 700,
            fontSize: '14px',
            flexShrink: 0,
          }}
        >
          {user?.email?.charAt(0).toUpperCase() ?? '?'}
        </div>
      </header>

      {/* Main content */}
      <main
        className="page-content"
        style={{
          marginRight: sidebarCollapsed ? 0 : 'var(--sidebar-w)',
          transition: 'margin-right 250ms ease',
        }}
      >
        <div className="animate-fade-in">{children}</div>
      </main>

      {/* Toast notifications */}
      <ToastContainer />
    </div>
  )
}
