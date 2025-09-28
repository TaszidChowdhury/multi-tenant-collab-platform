import { create } from 'zustand'

type AuthState = {
  isAuthenticated: boolean
  setAuthenticated: (v: boolean) => void
  logout: () => void
}

export const useAuth = create<AuthState>((set) => ({
  isAuthenticated: !!localStorage.getItem('access_token'),
  setAuthenticated: (v) => set({ isAuthenticated: v }),
  logout: () => {
    localStorage.removeItem('access_token')
    set({ isAuthenticated: false })
  }
}))


