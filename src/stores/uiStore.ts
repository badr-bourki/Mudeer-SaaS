import { create } from 'zustand'

export type ToastVariant = 'success' | 'error' | 'warning' | 'info'

export interface ToastItem {
  id: string
  message: string
  variant: ToastVariant
}

interface UIState {
  sidebarCollapsed: boolean
  toasts: ToastItem[]
  toggleSidebar: () => void
  addToast: (message: string, variant?: ToastVariant) => void
  removeToast: (id: string) => void
}

export const useUIStore = create<UIState>()((set, get) => ({
  sidebarCollapsed: false,
  toasts: [],

  toggleSidebar: () =>
    set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  addToast: (message, variant = 'info') => {
    const id = crypto.randomUUID()
    set((s) => ({
      toasts: [...s.toasts, { id, message, variant }],
    }))
    // Auto-dismiss after 4s
    setTimeout(() => {
      get().removeToast(id)
    }, 4000)
  },

  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
