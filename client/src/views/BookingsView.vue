<script setup>
import { ref } from 'vue'
import { useAuth, useBookings, useEvents } from '../stores'

const auth = useAuth(), store = useBookings(), events = useEvents()
const admin = auth.user.role === 'admin', eventId = ref(''), error = ref(''), loading = ref(true)
const load = async () => {
  loading.value = true
  try { await store.fetch(admin, eventId.value ? { event_id: eventId.value } : {}); error.value = '' }
  catch (e) { error.value = e.message }
  finally { loading.value = false }
}
load()
if (admin) events.fetch().catch(e => { error.value = e.message })
async function act(fn) {
  error.value = ''
  try { await fn() } catch (e) { error.value = e.message }
  await load()
}
const cancel = booking => confirm(`Cancel your booking for ${booking.title}?`) && act(() => store.cancel(booking.id))
const eventDate = value => new Date(`${value}T00:00:00`).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })
</script>

<template>
  <section>
    <span class="eyebrow"><span class="eyebrow-dot"></span>Your plans</span>
    <h1 class="page-title">{{ admin ? 'Bookings from your community' : 'Your bookings' }}</h1>
    <p class="muted">{{ admin ? 'Keep an eye on reservations and help guests get ready.' : 'All your upcoming plans, in one happy place.' }}</p>
    <div v-if="admin" class="row" style="margin:22px 0">
      <label class="muted" for="event-filter">Filter by event</label>
      <select id="event-filter" v-model="eventId" @change="load">
        <option value="">All events</option><option v-for="event in events.list" :key="event.id" :value="event.id">{{ event.title }}</option>
      </select>
    </div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-if="loading" class="muted">Loading bookings…</p>
    <div v-else-if="store.list.length" class="booking-list">
      <article v-for="booking in store.list" :key="booking.id" class="booking-row">
        <div>
          <h3>{{ booking.title }}</h3>
          <p>{{ eventDate(booking.event_date) }} · Booked {{ new Date(booking.booking_date).toLocaleDateString('en', { month: 'short', day: 'numeric' }) }}</p>
          <p v-if="admin" style="margin-top:5px">{{ booking.full_name }} · {{ booking.email }}</p>
        </div>
        <div class="booking-actions">
          <span class="status-pill" :class="`status-${booking.status}`">{{ booking.status }}</span>
          <button v-if="admin && booking.status === 'pending'" class="button button-small button-lime"
            @click="act(() => store.setStatus(booking.id, 'confirmed'))">Confirm</button>
          <button v-if="booking.status !== 'cancelled'" class="button button-small button-danger"
            @click="cancel(booking)">Cancel</button>
        </div>
      </article>
    </div>
    <div v-else-if="!error" class="empty-state" style="margin-top:28px">
      <span class="empty-icon" aria-hidden="true">✳</span>
      <h3>{{ admin ? 'No bookings to review' : 'Nothing on the calendar yet' }}</h3>
      <p>{{ admin ? 'When guests book an event, you’ll see their reservations here.' : 'There are great events waiting to meet you.' }}</p>
      <RouterLink v-if="!admin" to="/" class="button button-small">Explore events</RouterLink>
    </div>
  </section>
</template>
