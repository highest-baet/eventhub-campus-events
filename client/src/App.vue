<script setup>
import { useRouter } from 'vue-router'
import { useAuth } from './stores'
const auth = useAuth(), router = useRouter()
function logout() { auth.logout(); router.push('/login') }
</script>

<template>
  <header class="site-header">
    <nav class="nav-wrap">
      <RouterLink to="/" class="brand" aria-label="EventHub home">
        <span class="brand-mark">e</span>
        <span>event<span class="brand-light">hub</span></span>
      </RouterLink>
      <div class="nav-links">
        <RouterLink to="/">Explore</RouterLink>
        <template v-if="auth.user">
          <RouterLink to="/dashboard">My space</RouterLink>
          <RouterLink to="/bookings">My bookings</RouterLink>
          <RouterLink v-if="auth.user.role === 'admin'" to="/manage">Manage events</RouterLink>
        </template>
      </div>
      <div class="nav-actions">
        <template v-if="auth.user">
          <span class="nav-greeting">Hi, {{ auth.user.full_name.split(' ')[0] }}</span>
          <button class="button button-quiet button-small" @click="logout">Log out</button>
        </template>
        <RouterLink v-else to="/login" class="button button-small">Log in <span aria-hidden="true">↗</span></RouterLink>
      </div>
    </nav>
  </header>

  <main class="page-shell">
    <RouterView :key="$route.fullPath" />
  </main>

  <footer class="site-footer">
    <RouterLink to="/" class="brand footer-brand"><span class="brand-mark">e</span><span>event<span class="brand-light">hub</span></span></RouterLink>
    <span>Make room for something memorable.</span>
    <span>Made for your campus community <span aria-hidden="true">✳</span></span>
  </footer>
</template>
