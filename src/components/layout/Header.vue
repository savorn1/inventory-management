<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useI18n } from 'vue-i18n'
import { initials } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const { t, locale } = useI18n()

const emit = defineEmits<{ toggleSidebar: [] }>()

const pageTitleKeys: Record<string, string> = {
  '/dashboard':  'nav.dashboard',
  '/categories': 'nav.categories',
  '/products':   'nav.products',
  '/brands':     'nav.brands',
  '/suppliers':  'nav.suppliers',
  '/clients':    'nav.clients',
  '/users':      'nav.users',
  '/roles':      'nav.roles',
}

function toggleLocale() {
  const next = locale.value === 'en' ? 'zh' : 'en'
  locale.value = next
  localStorage.setItem('locale', next)
}

async function handleLogout() {
  await authStore.logout()
  router.push('/login')
}
</script>

<template>
  <header class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-7 shrink-0">
    <div class="flex items-center gap-3">
      <!-- Hamburger — mobile only -->
      <button
        class="md:hidden p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border-0 bg-transparent cursor-pointer"
        @click="emit('toggleSidebar')"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <h1 class="text-lg md:text-xl font-bold text-slate-800 m-0">
        {{ pageTitleKeys[route.path] ? t(pageTitleKeys[route.path]) : 'Admin' }}
      </h1>
    </div>

    <div class="flex items-center gap-3">
      <!-- Language toggle -->
      <button
        class="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 text-slate-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors bg-transparent cursor-pointer"
        @click="toggleLocale"
      >
        {{ locale === 'en' ? '中文' : 'EN' }}
      </button>

      <!-- Username label -->
      <span v-if="authStore.profile" class="hidden sm:block text-sm text-slate-500 font-medium">
        {{ authStore.profile.username }}
      </span>

      <!-- Avatar -->
      <div class="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
        {{ authStore.profile ? initials(authStore.profile.username) : 'A' }}
      </div>

      <!-- Logout -->
      <button
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors border-0 bg-transparent cursor-pointer"
        :title="t('auth.logout')"
        @click="handleLogout"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        <span class="hidden sm:inline">{{ t('auth.logout') }}</span>
      </button>
    </div>
  </header>
</template>
