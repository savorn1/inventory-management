import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api'
import type { UserProfile } from '@/api'

const TOKEN_KEY = 'access_token'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY))
  const profile = ref<UserProfile | null>(null)

  const isAuthenticated = computed(() => !!token.value)
  const permissionSet = computed(() => new Set(profile.value?.permissions ?? []))

  function can(permission: string) {
    return permissionSet.value.has(permission)
  }

  function canAny(...perms: string[]) {
    return perms.some(p => permissionSet.value.has(p))
  }

  async function login(name: string, password: string) {
    const res = await authApi.login({ name, password })
    token.value = res.data.accessToken
    localStorage.setItem(TOKEN_KEY, res.data.accessToken)
    await fetchProfile()
  }

  async function fetchProfile() {
    if (!token.value) return
    try {
      const res = await authApi.profile()
      profile.value = res.data
    } catch {
      // token may be invalid — clear it
      logout()
    }
  }

  async function logout() {
    try {
      if (token.value) await authApi.logout()
    } catch { /* ignore */ }
    token.value = null
    profile.value = null
    localStorage.removeItem(TOKEN_KEY)
  }

  return { token, profile, isAuthenticated, can, canAny, login, logout, fetchProfile }
})
