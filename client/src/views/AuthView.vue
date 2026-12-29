<script setup>
import { ref, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '../stores'

const auth = useAuth(), router = useRouter(), route = useRoute()
const mode = ref('login'), error = ref(''), submitting = ref(false)
const form = reactive({ full_name: '', email: '', password: '' })
async function submit() {
  error.value = ''
  submitting.value = true
  try {
    await auth.enter(mode.value, form)
    const destination = route.query.redirect
    router.push(typeof destination === 'string' && destination.startsWith('/') && !destination.startsWith('//')
      ? destination : '/dashboard')
  } catch (e) { error.value = e.message }
  finally { submitting.value = false }
}
</script>

<template>
  <section class="auth-layout">
    <div class="auth-story">
      <span class="eyebrow"><span class="eyebrow-dot"></span>More than a calendar</span>
      <h2>Your next great story starts with showing up.</h2>
      <p>Meet your people, try the thing you’ve been curious about, and make campus feel a little more like yours.</p>
    </div>
    <form class="auth-form" @submit.prevent="submit">
      <span class="eyebrow">{{ mode === 'login' ? 'Welcome back' : 'You’re invited' }}</span>
      <h1>{{ mode === 'login' ? 'Good to see you.' : 'Join the community.' }}</h1>
      <p>{{ mode === 'login' ? 'Log in to find your next favorite thing.' : 'Create an account and start making plans.' }}</p>
      <div class="form-stack">
        <label v-if="mode === 'register'">Your name
          <input v-model="form.full_name" placeholder="Jamie Taylor" autocomplete="name" required>
        </label>
        <label>Email address
          <input v-model="form.email" type="email" placeholder="you@example.com" autocomplete="email" required>
        </label>
        <label>Password
          <input v-model="form.password" type="password" placeholder="At least 8 characters"
            :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" minlength="8" required>
        </label>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button class="button" :disabled="submitting">
          {{ submitting ? 'One moment…' : mode === 'login' ? 'Log in' : 'Create my account' }}
          <span aria-hidden="true">↗</span>
        </button>
      </div>
      <div class="auth-switch">
        {{ mode === 'login' ? 'New around here?' : 'Already have an account?' }}
        <button type="button" @click="mode = mode === 'login' ? 'register' : 'login'; error = ''">
          {{ mode === 'login' ? 'Create an account' : 'Log in instead' }}
        </button>
      </div>
    </form>
  </section>
</template>
