<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Sidebar, Header } from '@/components/layout'
import { useAuthStore } from '@/stores/auth'
import AppToast from '@/components/ui/AppToast.vue'

const route = useRoute()
const authStore = useAuthStore()
const sidebarOpen = ref(false)

const isPublicRoute = computed(() => !!route.meta.public)

onMounted(() => {
  if (authStore.isAuthenticated && !authStore.profile) {
    authStore.fetchProfile()
  }
})
</script>

<template>
  <AppToast />

  <!-- Public routes (login) — no layout shell -->
  <RouterView v-if="isPublicRoute" />

  <!-- Authenticated layout -->
  <div v-else class="flex min-h-screen bg-slate-100">
    <!-- Mobile backdrop -->
    <Transition
      enter-from-class="opacity-0"
      enter-active-class="transition-opacity duration-300"
      leave-to-class="opacity-0"
      leave-active-class="transition-opacity duration-300"
    >
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 bg-black/50 z-20 md:hidden"
        @click="sidebarOpen = false"
      />
    </Transition>

    <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />

    <div class="flex flex-col flex-1 min-w-0">
      <Header @toggle-sidebar="sidebarOpen = !sidebarOpen" />
      <main class="flex-1 overflow-y-auto">
        <RouterView />
      </main>
    </div>
  </div>
</template>
