import { create } from 'zustand'

const getStored = (key) => { try { return JSON.parse(localStorage.getItem(key)) } catch { return null } }

export const useAuthStore = create((set, get) => ({
  user:  getStored('pos-user'),
  token: localStorage.getItem('pos-token'),

  login: (userData, token) => {
    localStorage.setItem('pos-token', token)
    localStorage.setItem('pos-user',  JSON.stringify(userData))
    set({ user: userData, token })
  },

  logout: () => {
    localStorage.removeItem('pos-token')
    localStorage.removeItem('pos-user')
    set({ user: null, token: null })
  },

  isAuthenticated: () => !!get().token,
  isAdmin:         () => get().user?.role === 'admin',
}))
