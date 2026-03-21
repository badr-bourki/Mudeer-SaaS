import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import { router } from '@/router'
import { useAuthStore } from '@/stores/authStore'
import { Spinner } from '@/components/ui/Spinner'
import '@/i18n'
import '@/index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 min
      retry: 1,
    },
  },
})

// Initialize Auth
useAuthStore.getState().initialize()

function FullPageSuspense() {
  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center">
      <div className="flex items-center gap-3 mb-6 animate-pulse-soft">
        <img src="/logo.png" alt="Mudeer Logo" className="w-12 h-12 object-contain" />
        <h1 className="text-4xl font-heading font-extrabold text-ink">
          مدير<span className="text-accent">.</span>
        </h1>
      </div>
      <Spinner size="lg" className="text-accent" />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<FullPageSuspense />}>
        <RouterProvider router={router} />
      </Suspense>
    </QueryClientProvider>
  </StrictMode>
)
