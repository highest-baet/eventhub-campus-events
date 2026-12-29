<script setup>
import { ref } from 'vue'
import api from '../api'
import { useAuth } from '../stores'

const auth = useAuth(), data = ref(null), error = ref('')
const admin = auth.user.role === 'admin'
api.get(`/dashboard/${auth.user.role}`).then(value => { data.value = value }, e => { error.value = e.message })
const label = key => key.replaceAll('_', ' ')
const stats = value => Object.entries(value).filter(([key]) => key !== 'recent')
const shortDate = value => new Date(`${value}T00:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' })
</script>

<template>
  <section>
    <div class="dashboard-head">
      <div>
        <span class="eyebrow"><span class="eyebrow-dot"></span>{{ admin ? 'Community overview' : 'Your EventHub' }}</span>
        <h1>{{ admin ? 'Good things are happening.' : `Hey, ${auth.user.full_name.split(' ')[0]}.` }}</h1>
        <p class="muted">{{ admin ? 'A snapshot of the people and events bringing campus together.' : 'Here’s what’s on your calendar and what’s coming up.' }}</p>
      </div>
      <RouterLink v-if="admin" to="/manage" class="button button-small">Create an event <span aria-hidden="true">＋</span></RouterLink>
      <RouterLink v-else to="/" class="button button-small">Find an event <span aria-hidden="true">↗</span></RouterLink>
    </div>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <template v-if="data">
      <div class="stats-grid">
        <div v-for="[key, value] in stats(data)" :key="key" class="stat-card">
          <b>{{ value }}</b><span>{{ label(key) }}</span>
        </div>
      </div>

      <div class="section-heading">
        <div><span class="eyebrow">The latest</span><h2>{{ admin ? 'Recent bookings' : 'Your recent bookings' }}</h2></div>
        <RouterLink to="/bookings" class="text-link">View all bookings →</RouterLink>
      </div>
      <div v-if="data.recent.length" class="recent-list">
        <div v-for="booking in data.recent" :key="booking.id" class="recent-row">
          <div>
            <b>{{ booking.title }}</b>
            <small>{{ shortDate(booking.event_date) }}<template v-if="admin"> · {{ booking.full_name }}</template></small>
          </div>
          <span class="status-pill" :class="`status-${booking.status}`">{{ booking.status }}</span>
        </div>
      </div>
      <div v-else class="empty-state">
        <span class="empty-icon" aria-hidden="true">✳</span>
        <h3>{{ admin ? 'No bookings yet' : 'Your next plan is out there' }}</h3>
        <p>{{ admin ? 'Bookings will show up here as people join events.' : 'Book a spot at an event and it’ll show up here.' }}</p>
        <RouterLink v-if="!admin" to="/" class="button button-small">Explore events</RouterLink>
      </div>
    </template>
  </section>
</template>
