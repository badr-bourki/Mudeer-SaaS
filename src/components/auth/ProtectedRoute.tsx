import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

export function ProtectedRoute() {
  const { session, isLoading } = useAuthStore()

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg)',
        }}
      >
        <div className="animate-pulse-soft" style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'var(--accent)',
              margin: '0 auto 12px',
            }}
          />
          <p style={{ color: 'var(--muted)', fontSize: '14px' }}>جاري التحميل...</p>
        </div>
      </div>
    )
  }

  return session ? <Outlet /> : <Navigate to="/login" replace />
}
