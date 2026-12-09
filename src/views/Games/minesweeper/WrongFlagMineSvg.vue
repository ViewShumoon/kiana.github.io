<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number;
  }>(),
  { size: 16 }
);
</script>

<template>
  <svg viewBox="0 0 16 16" :style="{ width: `${size}px`, height: `${size}px` }" class="wrong-flag-svg" aria-hidden="true">
    <line x1="8" y1="1.5" x2="8" y2="14.5" stroke="#000000" stroke-width="1.5" />
    <line x1="1.5" y1="8" x2="14.5" y2="8" stroke="#000000" stroke-width="1.5" />
    <line x1="3.4" y1="3.4" x2="12.6" y2="12.6" stroke="#000000" stroke-width="1.3" />
    <line x1="12.6" y1="3.4" x2="3.4" y2="12.6" stroke="#000000" stroke-width="1.3" />
    <circle cx="8" cy="8" r="4.5" fill="#000000" />
    <rect x="6" y="6" width="1.8" height="1.8" fill="#FFFFFF" />
    <line x1="2.2" y1="2.2" x2="13.8" y2="13.8" stroke="#FF0000" stroke-width="2" />
    <line x1="13.8" y1="2.2" x2="2.2" y2="13.8" stroke="#FF0000" stroke-width="2" />
  </svg>
</template>

<style scoped>
.wrong-flag-svg {
  display: block;
}
</style>
