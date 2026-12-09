<script lang="ts">
export type SmileyMood = 'ready' | 'pressing' | 'lost';
</script>

<script setup lang="ts">
defineProps<{
  mood: SmileyMood;
}>();
</script>

<template>
  <svg viewBox="0 0 24 24" class="smiley-svg" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="#FFFF00" stroke="#000000" stroke-width="1.2" />
    <template v-if="mood === 'ready'">
      <rect x="8" y="8" width="2" height="2" fill="#000000" />
      <rect x="14" y="8" width="2" height="2" fill="#000000" />
      <path d="M 7.5 14 Q 12 18 16.5 14" fill="none" stroke="#000000" stroke-width="1.4" stroke-linecap="square" />
    </template>
    <template v-else-if="mood === 'pressing'">
      <rect x="7.8" y="7.5" width="2.4" height="2.4" fill="#000000" />
      <rect x="13.8" y="7.5" width="2.4" height="2.4" fill="#000000" />
      <circle cx="12" cy="15.5" r="2.2" fill="#000000" />
    </template>
    <template v-else>
      <path d="M 7.2 7.5 L 10.2 10.5 M 10.2 7.5 L 7.2 10.5" stroke="#000000" stroke-width="1.4" stroke-linecap="square" />
      <path d="M 13.8 7.5 L 16.8 10.5 M 16.8 7.5 L 13.8 10.5" stroke="#000000" stroke-width="1.4" stroke-linecap="square" />
      <path d="M 7.5 16.5 Q 12 12.8 16.5 16.5" fill="none" stroke="#000000" stroke-width="1.4" stroke-linecap="square" />
    </template>
  </svg>
</template>

<style scoped>
.smiley-svg {
  display: block;
  width: 20px;
  height: 20px;
}
</style>
