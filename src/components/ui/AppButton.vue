<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'cancel' | 'edit' | 'delete'
  size?: 'sm' | 'md'
  type?: 'button' | 'submit'
}>(), { variant: 'primary', size: 'md', type: 'button' })
</script>

<template>
  <button
    :type="type"
    class="font-semibold rounded-lg cursor-pointer transition-colors"
    :class="{
      'h-9 px-4 text-sm': size === 'md',
      'h-7 px-3 text-xs': size === 'sm',
      'bg-indigo-600 hover:bg-indigo-700 text-white border-0':   variant === 'primary',
      'bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200': variant === 'cancel',
      'bg-blue-50 hover:bg-blue-100 text-blue-700 border-0':     variant === 'edit',
      'bg-red-50 hover:bg-red-100 text-red-600 border-0':        variant === 'delete',
    }"
  >
    <slot />
  </button>
</template>
