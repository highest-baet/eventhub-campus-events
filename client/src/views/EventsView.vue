<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useEvents } from '../stores'
import EventCard from '../components/EventCard.vue'

const store = useEvents(), error = ref('')
const q = reactive({ search: '', category: '', status: '', sort: 'asc' })
const eventCount = computed(() => store.list.length)
const activeCount = computed(() => store.list.filter(e => ['open', 'upcoming'].includes(e.current_status)).length)
const load = () => store.fetch(q).then(() => { error.value = '' }, e => { error.value = e.message })
const selectCategory = id => { q.category = q.category === String(id) ? '' : String(id) }
watch(q, load, { immediate: true })
store.fetchCategories().catch(e => { error.value = e.message })
</script>

<template>
  <section class="hero">
    <div class="hero-copy">
      <span class="eyebrow"><span class="eyebrow-dot"></span>Your campus, happening</span>
      <h1>Find your people.<br>Find your <em>thing.</em></h1>
      <p>From hands-on workshops to nights you’ll talk about later, your next favorite memory starts here.</p>
      <a class="button" href="#discover">Explore what’s on <span aria-hidden="true">↓</span></a>
      <div class="hero-stats">
        <div><b>{{ eventCount }}</b> events to explore</div>
        <div><b>{{ activeCount }}</b> open to join</div>
      </div>
    </div>
    <div class="hero-art" aria-label="Friends sharing a meal together">
      <div class="hero-note">
        <span class="hero-note-icon" aria-hidden="true">✳</span>
        <span><b>Good things happen together</b><small>Your community is waiting</small></span>
      </div>
    </div>
  </section>

  <section id="discover">
    <div class="section-heading">
      <div>
        <span class="eyebrow">The good stuff</span>
        <h2>What’s happening</h2>
        <p>Find a new interest, learn something useful, or just show up.</p>
      </div>
      <span class="muted">{{ eventCount }} {{ eventCount === 1 ? 'event' : 'events' }}</span>
    </div>

    <div class="filter-bar">
      <label class="search-wrap">
        <span aria-hidden="true">⌕</span>
        <input v-model="q.search" placeholder="Search events, workshops, and more" aria-label="Search events">
      </label>
      <select v-model="q.status" aria-label="Filter by event status">
        <option value="">Any status</option>
        <option v-for="status in ['open', 'upcoming', 'full', 'cancelled', 'completed']" :key="status" :value="status">
          {{ status.charAt(0).toUpperCase() + status.slice(1) }}
        </option>
      </select>
      <select v-model="q.sort" aria-label="Sort events">
        <option value="asc">Soonest first</option>
        <option value="desc">Latest first</option>
      </select>
    </div>

    <div class="category-row" aria-label="Filter by category">
      <button class="chip" :class="{ active: !q.category }" @click="q.category = ''">Everything</button>
      <button v-for="category in store.categories" :key="category.id" class="chip"
        :class="{ active: q.category === String(category.id) }" @click="selectCategory(category.id)">
        {{ category.name }}
      </button>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
    <div v-else class="event-grid">
      <EventCard v-for="event in store.list" :key="event.id" :event="event" />
      <div v-if="!store.list.length" class="empty-state">
        <span class="empty-icon" aria-hidden="true">⌕</span>
        <h3>No events found</h3>
        <p>Try another search or clear your filters to see what’s happening.</p>
        <button class="button button-quiet button-small" @click="Object.assign(q, { search: '', category: '', status: '' })">
          Clear filters
        </button>
      </div>
    </div>
  </section>
</template>
