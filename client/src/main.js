import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import { useAuth } from './stores'
import Auth from './views/AuthView.vue'
import Events from './views/EventsView.vue'
import Details from './views/EventDetailsView.vue'
import Dashboard from './views/DashboardView.vue'
import Bookings from './views/BookingsView.vue'
import Manage from './views/AdminEventsView.vue'
import './style.css'
const router = createRouter({ history: createWebHistory(), routes: [
  { path: '/', component: Events },
  { path: '/events/:id', component: Details },
  { path: '/login', component: Auth },
  { path: '/dashboard', component: Dashboard, meta: { auth: true } },
  { path: '/bookings', component: Bookings, meta: { auth: true } },
  { path: '/manage', component: Manage, meta: { auth: true, admin: true } },
  { path: '/:any(.*)', component: { template: '', render: () => 'Page not found' } }
] })
// Convenience only: the API enforces permissions itself.
router.beforeEach(async to => {
  const auth = useAuth()
  try { await auth.load() } catch { auth.logout() }
  if (to.meta.auth && !auth.user) return '/login'
  if (to.meta.admin && auth.user.role !== 'admin') return '/dashboard'
})
createApp(App).use(createPinia()).use(router).mount('#app')
