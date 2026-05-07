<script setup lang="ts">
defineProps<{
  label?: string
  hint?: string
  error?: string
  required?: boolean
  inputId?: string
  tooltip?: string
}>()
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <!-- Label row -->
    <div v-if="label" class="flex items-center gap-1.5">
      <label :for="inputId" class="text-xs font-semibold text-slate-600">
        {{ label }}<span v-if="required" class="text-rose-500 ml-0.5">*</span>
      </label>
      <span
        v-if="tooltip"
        class="w-4 h-4 rounded-full bg-slate-200 text-slate-500 text-[10px] font-bold flex items-center justify-center cursor-help shrink-0"
        :title="tooltip"
      >?</span>
    </div>

    <!-- Control -->
    <slot />

    <!-- Error / hint -->
    <p v-if="error" class="text-xs text-rose-500 leading-tight">{{ error }}</p>
    <p v-else-if="hint" class="text-xs text-slate-400 leading-tight">{{ hint }}</p>
  </div>
</template>
