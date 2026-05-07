<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  page: number
  totalPages: number
  totalCount: number
  size: number
  loading?: boolean
}>()

const emit = defineEmits<{
  change: [page: number]
  sizeChange: [size: number]
}>()

const from = computed(() => props.totalCount === 0 ? 0 : (props.page - 1) * props.size + 1)
const to   = computed(() => Math.min(props.page * props.size, props.totalCount))

const pageNumbers = computed<(number | '...')[]>(() => {
  const total   = props.totalPages
  const current = props.page
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages: (number | '...')[] = [1]
  if (current > 3) pages.push('...')
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
    pages.push(i)
  }
  if (current < total - 2) pages.push('...')
  pages.push(total)
  return pages
})

const PAGE_SIZES = [10, 20, 50]
</script>

<template>
  <div v-if="totalCount > 0" class="flex flex-wrap items-center justify-between gap-3 pt-1">
    <!-- Info -->
    <p class="text-xs text-slate-500 shrink-0">
      Showing <span class="font-semibold text-slate-700">{{ from }}–{{ to }}</span>
      of <span class="font-semibold text-slate-700">{{ totalCount }}</span> entries
    </p>

    <div class="flex items-center gap-2">
      <!-- Page size -->
      <div class="flex items-center gap-1.5">
        <span class="text-xs text-slate-500 whitespace-nowrap">Rows</span>
        <select
          :value="size"
          class="h-8 px-2 border border-slate-200 rounded-lg text-xs bg-white outline-none focus:border-indigo-500 cursor-pointer"
          @change="emit('sizeChange', Number(($event.target as HTMLSelectElement).value))"
        >
          <option v-for="s in PAGE_SIZES" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>

      <!-- Page buttons -->
      <div class="flex items-center gap-1">
        <!-- Prev -->
        <button
          :disabled="page <= 1 || loading"
          class="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors bg-white"
          @click="emit('change', page - 1)"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <!-- Page numbers -->
        <template v-for="p in pageNumbers" :key="String(p) + Math.random()">
          <span v-if="p === '...'" class="w-8 h-8 flex items-center justify-center text-xs text-slate-400 select-none">…</span>
          <button
            v-else
            :disabled="loading"
            class="w-8 h-8 flex items-center justify-center rounded-lg text-xs font-semibold border transition-colors"
            :class="p === page
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-600'"
            @click="emit('change', p as number)"
          >
            {{ p }}
          </button>
        </template>

        <!-- Next -->
        <button
          :disabled="page >= totalPages || loading"
          class="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors bg-white"
          @click="emit('change', page + 1)"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>
