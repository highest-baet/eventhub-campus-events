import { defineStore } from 'pinia'
import api from '../api'
export const useAuth = defineStore('auth', {
  state: () => ({ user: null }),
  actions: {
    async load() { if (!this.user && localStorage.getItem('token')) this.user = await api.get('/auth/me') },
    async enter(mode, form) { const s = await api.post(`/auth/${mode}`, form); localStorage.setItem('token', s.token); this.user = s.user },
    logout() { localStorage.removeItem('token'); this.user = null }
  }
})
export const useEvents = defineStore('events', {
  state: () => ({ list: [], categories: [] }),
  actions: {
    async fetch(params) { this.list = await api.get('/events', { params }) },
    async fetchCategories() { this.categories = await api.get('/categories') }
  }
})
export const useBookings = defineStore('bookings', {
  state: () => ({ list: [] }),
  actions: {
    async fetch(admin, params) { this.list = await api.get(admin ? '/bookings' : '/bookings/my', { params }) },
    book: event_id => api.post('/bookings', { event_id }),
    cancel: id => api.delete(`/bookings/${id}`),
    setStatus: (id, status) => api.put(`/bookings/${id}/status`, { status })
  }
})
