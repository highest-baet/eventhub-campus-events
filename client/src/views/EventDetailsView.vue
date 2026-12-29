<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../api'
import { useAuth, useBookings } from '../stores'

const auth = useAuth(), bookings = useBookings(), route = useRoute(), router = useRouter()
const event = ref(null), message = ref(''), error = ref(''), loading = ref(true)
const coverClass = computed(() => ({
  Technology: 'cover-tech', Career: 'cover-career', Culture: 'cover-culture',
  Design: 'cover-design', Business: 'cover-business', Wellness: 'cover-wellness'
}[event.value?.category] || 'cover-community'))
const icon = computed(() => ({
  Technology: '⌘', Career: '↗', Culture: '✳', Design: '✿',
  Business: '◈', Wellness: '☀', Community: '♡'
}[event.value?.category] || '✦'))
const eventDate = computed(() => event.value && new Date(`${event.value.event_date}T00:00:00`)
  .toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }))
const bookedPercent = computed(() => event.value ? Math.min(100, event.value.booked / event.value.capacity * 100) : 0)

async function load() {
  loading.value = true
  try { event.value = await api.get(`/events/${route.params.id}`); error.value = '' }
  catch (e) { error.value = e.message }
  finally { loading.value = false }
}
async function book() {
  if (!auth.user) return router.push({ path: '/login', query: { redirect: route.fullPath } })
  try {
    await bookings.book(event.value.id)
    message.value = 'You’re on the list! Your booking is pending confirmation.'
    await load()
  } catch (e) { message.value = e.message }
}
load()
</script>

<template>
  <section class="detail-page">
    <RouterLink to="/" class="back-link"><span aria-hidden="true">←</span> Back to all events</RouterLink>
    <p v-if="loading" class="muted">Loading event details…</p>
    <div v-else-if="error" class="empty-state">
      <span class="empty-icon" aria-hidden="true">✳</span><h3>We couldn’t find that event</h3>
      <p>{{ error }}</p><RouterLink to="/" class="button button-small">Browse events</RouterLink>
    </div>
    <template v-else-if="event">
      <div class="detail-cover" :class="coverClass">
        <span class="cover-emoji" aria-hidden="true">{{ icon }}</span>
        <span class="category-label">{{ event.category || 'Community' }}</span>
      </div>
      <div class="detail-layout">
        <article class="detail-copy">
          <span class="eyebrow"><span class="eyebrow-dot"></span>{{ event.current_status }}</span>
          <h1>{{ event.title }}</h1>
          <p>{{ event.description || 'Come along, meet new people, and be part of something happening on campus.' }}</p>
          <div class="detail-facts">
            <span><span aria-hidden="true">▦</span>{{ eventDate }}</span>
            <span><span aria-hidden="true">◷</span>{{ event.start_time }} – {{ event.end_time }}</span>
            <span><span aria-hidden="true">⌖</span>{{ event.location }}</span>
          </div>
          <h2>About this event</h2>
          <p>{{ event.description || 'A great chance to connect with your campus community. We hope to see you there!' }}</p>
        </article>
        <aside class="booking-box">
          <span class="eyebrow">Save your spot</span>
          <h3>{{ event.available_seats > 0 ? 'Come be part of it' : 'This one’s full' }}</h3>
          <p>{{ event.available_seats > 0 ? 'Booking is free. Your community is waiting.' : 'Keep an eye out for the next one.' }}</p>
          <button v-if="auth.user?.role !== 'admin'" class="button button-lime"
            :disabled="event.current_status !== 'open' || event.available_seats < 1" @click="book">
            {{ !auth.user ? 'Log in to book' : event.available_seats > 0 ? 'Book a free spot' : 'Fully booked' }}
            <span aria-hidden="true">↗</span>
          </button>
          <RouterLink v-else to="/manage" class="button button-quiet">Manage this event</RouterLink>
          <div class="seat-meter"><span :style="{ width: `${bookedPercent}%` }"></span></div>
          <small>{{ event.available_seats }} of {{ event.capacity }} spots available</small>
          <p v-if="message" class="notice">{{ message }}</p>
          <p v-if="event.current_status !== 'open' && event.available_seats > 0" class="notice">
            This event is {{ event.current_status }} and can’t be booked right now.
          </p>
        </aside>
      </div>
    </template>
  </section>
</template>
