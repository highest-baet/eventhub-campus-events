<script setup>
import { ref } from 'vue'
import api from '../api'
import { useEvents } from '../stores'

const store = useEvents(), error = ref(''), category = ref('')
const blank = () => ({ title: '', description: '', location: '', category_id: null, event_date: '', start_time: '', end_time: '', capacity: 20, status: 'open' })
const form = ref(blank())
const load = () => Promise.all([store.fetch(), store.fetchCategories()])
load().catch(e => { error.value = e.message })
async function run(fn) {
  error.value = ''
  try { await fn(); await load() } catch (e) { error.value = e.message }
}
const save = () => run(async () => {
  const value = form.value
  await (value.id ? api.put(`/events/${value.id}`, value) : api.post('/events', value))
  form.value = blank()
})
const remove = (path, name) => confirm(`Delete ${name}?`) && run(() => api.delete(path))
const addCategory = () => run(async () => {
  await api.post('/categories', { name: category.value })
  category.value = ''
})
const rename = item => {
  const name = prompt('New category name', item.name)
  if (name?.trim()) run(() => api.put(`/categories/${item.id}`, { ...item, name: name.trim() }))
}
const edit = event => { form.value = { ...event } }
const cancelEdit = () => { form.value = blank() }
const displayDate = value => new Date(`${value}T00:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' })
</script>

<template>
  <section>
    <div class="dashboard-head">
      <div><span class="eyebrow"><span class="eyebrow-dot"></span>Organizer tools</span><h1 class="page-title">Make something happen.</h1>
        <p class="muted">Create an event, keep the details fresh, and bring your community together.</p></div>
      <RouterLink to="/bookings" class="button button-quiet button-small">View bookings <span aria-hidden="true">↗</span></RouterLink>
    </div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <div class="admin-layout">
      <section class="admin-panel">
        <h2>{{ form.id ? 'Edit event' : 'Create an event' }}</h2>
        <form class="manage-form" @submit.prevent="save">
          <label>Event name<input v-model="form.title" placeholder="e.g. Design your first portfolio" required></label>
          <label>Tell people about it<textarea v-model="form.description" placeholder="What will guests learn, see, or do?" rows="3"></textarea></label>
          <label>Where is it happening?<input v-model="form.location" placeholder="Building, room, or meeting point" required></label>
          <label>Category
            <select v-model="form.category_id">
              <option :value="null">Choose a category</option>
              <option v-for="item in store.categories" :key="item.id" :value="item.id">{{ item.name }}</option>
            </select>
          </label>
          <div class="form-pair">
            <label>Date<input v-model="form.event_date" type="date" required></label>
            <label>Capacity<input v-model.number="form.capacity" type="number" min="1" required></label>
          </div>
          <div class="form-pair">
            <label>Starts<input v-model="form.start_time" type="time" required></label>
            <label>Ends<input v-model="form.end_time" type="time" required></label>
          </div>
          <label>Status
            <select v-model="form.status">
              <option v-for="status in ['open', 'upcoming', 'cancelled', 'completed']" :key="status">{{ status }}</option>
            </select>
          </label>
          <div class="row">
            <button class="button button-lime">{{ form.id ? 'Save changes' : 'Publish event' }} <span aria-hidden="true">↗</span></button>
            <button v-if="form.id" type="button" class="button button-quiet" @click="cancelEdit">Cancel edit</button>
          </div>
        </form>
        <div class="category-admin">
          <form class="row" @submit.prevent="addCategory">
            <input v-model="category" aria-label="New category name" placeholder="New category" required>
            <button class="button button-small button-quiet">Add category</button>
          </form>
          <span v-for="item in store.categories" :key="item.id" class="chip">
            {{ item.name }}
            <button :aria-label="`Rename ${item.name}`" @click="rename(item)">✎</button>
          </span>
        </div>
      </section>
      <section class="admin-panel">
        <div class="section-heading event-list-heading">
          <div><h2>Your events</h2><p>{{ store.list.length }} published experiences</p></div>
        </div>
        <div v-if="store.list.length" class="admin-event-list">
          <article v-for="event in store.list" :key="event.id" class="admin-event">
            <div>
              <b>{{ event.title }}</b>
              <small>{{ displayDate(event.event_date) }} · {{ event.current_status }} · {{ event.booked }}/{{ event.capacity }} booked</small>
            </div>
            <div class="admin-actions">
              <button class="button button-small button-quiet" @click="edit(event)">Edit</button>
              <button class="button button-small button-danger" @click="remove(`/events/${event.id}`, event.title)">Delete</button>
            </div>
          </article>
        </div>
        <div v-else class="empty-state">
          <span class="empty-icon" aria-hidden="true">✳</span><h3>Your first event starts here</h3>
          <p>Use the form to publish something for your community.</p>
        </div>
      </section>
    </div>
  </section>
</template>
