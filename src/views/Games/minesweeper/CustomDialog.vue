<script setup lang="ts">
import { type DifficultyConfig, clampCustomConfig } from './minesweeper';

const props = defineProps<{
  currentConfig: DifficultyConfig;
}>();

const emit = defineEmits<{
  apply: [config: DifficultyConfig];
  close: [];
}>();

const rows = ref(String(props.currentConfig.rows));
const cols = ref(String(props.currentConfig.cols));
const mines = ref(String(props.currentConfig.mines));

function handleSubmit() {
  const clamped = clampCustomConfig(Number(rows.value), Number(cols.value), Number(mines.value));
  emit('apply', clamped);
}
</script>

<template>
  <div
    class="custom-dialog"
    role="dialog"
    aria-modal="true"
    aria-labelledby="custom-dialog-title"
  >
    <div class="custom-dialog__window">
      <div class="custom-dialog__titlebar">
        <span id="custom-dialog-title">自定义雷区</span>
        <button
          type="button"
          aria-label="关闭自定义窗口"
          class="custom-dialog__close"
          @click="emit('close')"
        >
          ×
        </button>
      </div>

      <form class="custom-dialog__form" @submit.prevent="handleSubmit">
        <div class="custom-dialog__row">
          <label for="custom-rows" class="custom-dialog__label">高度 (行数 9-24):</label>
          <input
            id="custom-rows"
            v-model="rows"
            type="number"
            min="9"
            max="24"
            class="custom-dialog__input"
          />
        </div>

        <div class="custom-dialog__row">
          <label for="custom-cols" class="custom-dialog__label">宽度 (列数 9-30):</label>
          <input
            id="custom-cols"
            v-model="cols"
            type="number"
            min="9"
            max="30"
            class="custom-dialog__input"
          />
        </div>

        <div class="custom-dialog__row">
          <label for="custom-mines" class="custom-dialog__label">雷数 (1-668):</label>
          <input
            id="custom-mines"
            v-model="mines"
            type="number"
            min="1"
            max="719"
            class="custom-dialog__input"
          />
        </div>

        <div class="custom-dialog__actions">
          <button type="submit" class="custom-dialog__btn">
            确定
          </button>
          <button
            type="button"
            class="custom-dialog__btn"
            @click="emit('close')"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.custom-dialog button,
.custom-dialog input {
  font-family: inherit;
}

.custom-dialog {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background-color: rgba(0, 0, 0, 0.35);
}

.custom-dialog__window {
  width: 100%;
  max-width: 300px;
  padding: 3px;
  background-color: #c0c0c0;
  border: 2px solid;
  border-top-color: #ffffff;
  border-left-color: #ffffff;
  border-bottom-color: #404040;
  border-right-color: #404040;
  box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.45);
}

.custom-dialog__titlebar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 8px;
  background-color: #000080;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
}

.custom-dialog__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  background-color: #c0c0c0;
  color: #000000;
  font-size: 11px;
  line-height: 1;
  border: 1px solid;
  border-top-color: #ffffff;
  border-left-color: #ffffff;
  border-bottom-color: #404040;
  border-right-color: #404040;
  cursor: pointer;
}

.custom-dialog__form {
  padding: 16px;
  font-size: 12px;
  color: #000000;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.custom-dialog__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.custom-dialog__label {
  white-space: nowrap;
}

.custom-dialog__input {
  width: 80px;
  padding: 4px 8px;
  text-align: right;
  font-variant-numeric: tabular-nums;
  background-color: #ffffff;
  border: 1px solid;
  border-top-color: #808080;
  border-left-color: #808080;
  border-bottom-color: #ffffff;
  border-right-color: #ffffff;
}

.custom-dialog__input:focus {
  outline: none;
}

.custom-dialog__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 8px;
}

.custom-dialog__btn {
  padding: 4px 16px;
  background-color: #c0c0c0;
  border: 2px solid;
  border-top-color: #ffffff;
  border-left-color: #ffffff;
  border-bottom-color: #404040;
  border-right-color: #404040;
  cursor: pointer;
}

.custom-dialog__btn:active {
  border-top-color: #404040;
  border-left-color: #404040;
  border-bottom-color: #ffffff;
  border-right-color: #ffffff;
}
</style>
