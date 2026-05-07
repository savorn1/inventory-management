<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const authStore = useAuthStore()
const { t } = useI18n()

const form = reactive({ name: '', password: '' })
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await authStore.login(form.name, form.password)
    router.push('/dashboard')
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl shadow-lg w-full max-w-sm p-8">
      <!-- Logo -->
      <div class="flex items-center gap-2.5 mb-8">
        <div class="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0">
          <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <span class="text-xl font-bold text-slate-900">InvenAdmin</span>
      </div>

      <h1 class="text-2xl font-bold text-slate-900 mb-1">{{ t('auth.signIn') }}</h1>
      <p class="text-sm text-slate-500 mb-6">{{ t('auth.subtitle') }}</p>

      <form class="flex flex-col gap-4" @submit.prevent="submit">
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('auth.username') }}</label>
          <input
            v-model="form.name"
            class="px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 transition-colors"
            :placeholder="t('auth.username')"
            autocomplete="username"
            required
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('auth.password') }}</label>
          <input
            v-model="form.password"
            type="password"
            class="px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 transition-colors"
            :placeholder="t('auth.password')"
            autocomplete="current-password"
            required
          />
        </div>

        <p v-if="error" class="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {{ error }}
        </p>

        <button
          type="submit"
          :disabled="loading"
          class="h-10 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer border-0 mt-1"
        >
          {{ loading ? t('auth.loggingIn') : t('auth.signIn') }}
        </button>
      </form>
    </div>
  </div>
</template>
