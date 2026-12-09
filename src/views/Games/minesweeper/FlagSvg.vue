<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number;
  }>(),
  { size: 16 }
);
</script>

<template>
  <svg viewBox="0 0 16 16" :style="{ width: `${size}px`, height: `${size}px` }" class="flag-svg" aria-hidden="true">
    <polygon points="9,2.5 3.5,5.5 9,8.5" fill="#FF0000" />
    <rect x="8.2" y="2.5" width="1.4" height="9" fill="#000000" />
    <rect x="5" y="11.2" width="7" height="1.5" fill="#000000" />
    <rect x="3.5" y="12.5" width="10" height="1.6" fill="#000000" />
  </svg>
</template>

<style scoped>
.flag-svg {
  display: block;
}
</style>
