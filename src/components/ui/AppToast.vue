<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const { toasts, remove } = useToast()

const icons: Record<string, string> = {
  success: '✓',
  error: '✕',
  info: 'i',
}

const styles: Record<string, string> = {
  success: 'bg-emerald-500',
  error: 'bg-red-500',
  info: 'bg-indigo-500',
}
</script>

<template>
  <Teleport to="body">
    <div class="fixed top-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none">
      <TransitionGroup
        enter-from-class="opacity-0 translate-x-8"
        enter-active-class="transition-all duration-300 ease-out"
        leave-to-class="opacity-0 translate-x-8"
        leave-active-class="transition-all duration-200 ease-in"
      >
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="pointer-events-auto flex items-center gap-3 min-w-[260px] max-w-xs px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium"
          :class="styles[toast.type]"
        >
          <span class="flex-shrink-0 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
            {{ icons[toast.type] }}
          </span>
          <span class="flex-1">{{ toast.message }}</span>
          <button class="flex-shrink-0 opacity-70 hover:opacity-100 transition-opacity text-base leading-none" @click="remove(toast.id)">×</button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
