<script setup lang="ts">
defineProps<{ variant: 'success' | 'warning' | 'danger' }>()
</script>

<template>
  <span
    class="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold"
    :class="{
      'bg-green-100 text-green-700':  variant === 'success',
      'bg-yellow-100 text-yellow-700': variant === 'warning',
      'bg-red-100 text-red-700':      variant === 'danger',
    }"
  >
    <slot />
  </span>
</template>
