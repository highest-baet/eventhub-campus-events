<script setup>
defineProps({ event: { type: Object, required: true } })
const readableDate = date => new Date(`${date}T00:00:00`).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })
const iconFor = category => ({
  Technology: '⌘', Career: '↗', Culture: '✳', Design: '✿',
  Business: '◈', Wellness: '☀', Community: '♡'
}[category] || '✦')
const coverFor = category => ({
  Technology: 'cover-tech', Career: 'cover-career', Culture: 'cover-culture',
  Design: 'cover-design', Business: 'cover-business', Wellness: 'cover-wellness'
}[category] || 'cover-community')
</script>

<template>
  <RouterLink :to="`/events/${event.id}`" class="event-card">
    <div class="event-cover" :class="coverFor(event.category)">
      <span class="cover-emoji" aria-hidden="true">{{ iconFor(event.category) }}</span>
      <span class="category-label">{{ event.category || 'Community' }}</span>
    </div>
    <div class="event-body">
      <div class="event-date-line">
        <span>{{ readableDate(event.event_date) }}</span>
        <span class="status-pill" :class="`status-${event.current_status}`">{{ event.current_status }}</span>
      </div>
      <h3>{{ event.title }}</h3>
      <p class="event-description">{{ event.description }}</p>
      <div class="event-meta">
        <span><span class="meta-icon">◷</span>{{ event.start_time }} – {{ event.end_time }}</span>
        <span><span class="meta-icon">⌖</span>{{ event.location }}</span>
      </div>
      <div class="event-footer">
        <span class="seat-count" :class="{ low: event.available_seats < 6 }">
          {{ event.available_seats > 0 ? `${event.available_seats} spots left` : 'Fully booked' }}
        </span>
        <span class="card-arrow" aria-hidden="true">↗</span>
      </div>
    </div>
  </RouterLink>
</template>
