<script setup lang="ts">
const props = defineProps<{
  value: number;
  label: string;
  testId?: string;
}>();

const DIGIT_SEGMENTS: Record<string, [boolean, boolean, boolean, boolean, boolean, boolean, boolean]> = {
  '0': [true, true, true, true, true, true, false],
  '1': [false, true, true, false, false, false, false],
  '2': [true, true, false, true, true, false, true],
  '3': [true, true, true, true, false, false, true],
  '4': [false, true, true, false, false, true, true],
  '5': [true, false, true, true, false, true, true],
  '6': [true, false, true, true, true, true, true],
  '7': [true, true, true, false, false, false, false],
  '8': [true, true, true, true, true, true, true],
  '9': [true, true, true, true, false, true, true],
  '-': [false, false, false, false, false, false, true],
};

const formatted = computed(() => {
  const clamped = Math.max(-99, Math.min(999, Math.trunc(props.value)));
  if (clamped < 0) {
    return `-${String(Math.abs(clamped)).padStart(2, '0')}`;
  }
  return String(clamped).padStart(3, '0');
});

const chars = computed(() => formatted.value.split(''));

function getSegs(ch: string) {
  return DIGIT_SEGMENTS[ch] ?? DIGIT_SEGMENTS['0'];
}

const ON = '#FF0000';
const OFF = '#2B0000';
</script>

<template>
  <div
    :data-testid="testId"
    :aria-label="`${label}: ${value}`"
    role="status"
    class="led-display"
  >
    <span class="led-display__sr">{{ formatted }}</span>
    <svg
      v-for="(ch, idx) in chars"
      :key="idx"
      viewBox="0 0 13 23"
      class="led-display__digit"
      aria-hidden="true"
    >
      <polygon points="2,1 11,1 9,3 4,3" :fill="getSegs(ch)[0] ? ON : OFF" />
      <polygon points="11.5,1.5 11.5,11 9.5,9.5 9.5,3.5" :fill="getSegs(ch)[1] ? ON : OFF" />
      <polygon points="11.5,12 11.5,21.5 9.5,19.5 9.5,13.5" :fill="getSegs(ch)[2] ? ON : OFF" />
      <polygon points="2,22 11,22 9,20 4,20" :fill="getSegs(ch)[3] ? ON : OFF" />
      <polygon points="1.5,12 1.5,21.5 3.5,19.5 3.5,13.5" :fill="getSegs(ch)[4] ? ON : OFF" />
      <polygon points="1.5,1.5 1.5,11 3.5,9.5 3.5,3.5" :fill="getSegs(ch)[5] ? ON : OFF" />
      <polygon points="2.5,11.5 4,10 9,10 10.5,11.5 9,13 4,13" :fill="getSegs(ch)[6] ? ON : OFF" />
    </svg>
  </div>
</template>

<style scoped>
.led-display {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
  padding: 3px 4px;
  background-color: #000000;
  border: 1px solid;
  border-top-color: #808080;
  border-left-color: #808080;
  border-bottom-color: #ffffff;
  border-right-color: #ffffff;
  user-select: none;
}

.led-display__digit {
  display: block;
  flex-shrink: 0;
  width: 13px;
  height: 23px;
}

.led-display__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
  font-variant-numeric: tabular-nums;
}
</style>
