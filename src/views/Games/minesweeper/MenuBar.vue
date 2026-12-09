<script setup lang="ts">
import type { DifficultyKey } from './minesweeper';
import FlagSvg from './FlagSvg.vue';
import MineSvg from './MineSvg.vue';

defineProps<{
  activeDifficulty: DifficultyKey;
  marksEnabled: boolean;
  soundEnabled: boolean;
  flagMode: boolean;
}>();

const emit = defineEmits<{
  newGame: [];
  selectDifficulty: [key: Exclude<DifficultyKey, 'custom'>];
  openCustom: [];
  toggleMarks: [];
  toggleSound: [];
  toggleFlagMode: [];
  openHelp: [];
}>();

const openMenu = ref<'game' | 'help' | null>(null);
const barRef = ref<HTMLDivElement | null>(null);

function handleOutside(e: MouseEvent) {
  if (barRef.value && !barRef.value.contains(e.target as Node)) {
    openMenu.value = null;
  }
}

function handleKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    openMenu.value = null;
  }
}

onMounted(() => {
  window.addEventListener('mousedown', handleOutside);
  window.addEventListener('keydown', handleKey);
});

onUnmounted(() => {
  window.removeEventListener('mousedown', handleOutside);
  window.removeEventListener('keydown', handleKey);
});
</script>

<template>
  <div
    ref="barRef"
    class="menu-bar"
    role="menubar"
    aria-label="扫雷菜单栏"
  >
    <div class="menu-bar__group">
      <!-- 游戏(G) -->
      <div class="menu-bar__item-wrap">
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          :aria-expanded="openMenu === 'game'"
          :class="['menu-bar__trigger', openMenu === 'game' ? 'menu-bar__trigger--open' : '']"
          @click="openMenu = openMenu === 'game' ? null : 'game'"
          @mouseenter="openMenu && (openMenu = 'game')"
        >
          游戏(G)
        </button>

        <div
          v-if="openMenu === 'game'"
          role="menu"
          aria-label="游戏菜单"
          class="menu-bar__dropdown menu-bar__dropdown--game"
        >
          <button
            type="button"
            role="menuitem"
            class="menu-bar__menu-item"
            @click="
              openMenu = null;
              emit('newGame');
            "
          >
            <span>开局(N)</span>
            <span class="menu-bar__hint menu-bar__hint--strong">F2</span>
          </button>

          <div class="menu-bar__separator" />

          <button
            type="button"
            role="menuitemradio"
            :aria-checked="activeDifficulty === 'beginner'"
            class="menu-bar__menu-item"
            @click="
              openMenu = null;
              emit('selectDifficulty', 'beginner');
            "
          >
            <span>{{ activeDifficulty === 'beginner' ? '✓ ' : '\u00A0\u00A0 ' }}初级(B)</span>
            <span class="menu-bar__hint">9×9</span>
          </button>
          <button
            type="button"
            role="menuitemradio"
            :aria-checked="activeDifficulty === 'intermediate'"
            class="menu-bar__menu-item"
            @click="
              openMenu = null;
              emit('selectDifficulty', 'intermediate');
            "
          >
            <span>{{ activeDifficulty === 'intermediate' ? '✓ ' : '\u00A0\u00A0 ' }}中级(I)</span>
            <span class="menu-bar__hint">16×16</span>
          </button>
          <button
            type="button"
            role="menuitemradio"
            :aria-checked="activeDifficulty === 'expert'"
            class="menu-bar__menu-item"
            @click="
              openMenu = null;
              emit('selectDifficulty', 'expert');
            "
          >
            <span>{{ activeDifficulty === 'expert' ? '✓ ' : '\u00A0\u00A0 ' }}高级(E)</span>
            <span class="menu-bar__hint">30×16</span>
          </button>
          <button
            type="button"
            role="menuitemradio"
            :aria-checked="activeDifficulty === 'custom'"
            class="menu-bar__menu-item"
            @click="
              openMenu = null;
              emit('openCustom');
            "
          >
            <span>{{ activeDifficulty === 'custom' ? '✓ ' : '\u00A0\u00A0 ' }}自定义(C)...</span>
          </button>

          <div class="menu-bar__separator" />

          <button
            type="button"
            role="menuitemcheckbox"
            :aria-checked="marksEnabled"
            class="menu-bar__menu-item"
            @click="
              openMenu = null;
              emit('toggleMarks');
            "
          >
            <span>{{ marksEnabled ? '✓ ' : '\u00A0\u00A0 ' }}标记(?)</span>
          </button>
          <button
            type="button"
            role="menuitemcheckbox"
            :aria-checked="soundEnabled"
            class="menu-bar__menu-item"
            @click="
              openMenu = null;
              emit('toggleSound');
            "
          >
            <span>{{ soundEnabled ? '✓ ' : '\u00A0\u00A0 ' }}声音(S)</span>
          </button>
        </div>
      </div>

      <!-- 帮助(H) -->
      <div class="menu-bar__item-wrap">
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          :aria-expanded="openMenu === 'help'"
          :class="['menu-bar__trigger', openMenu === 'help' ? 'menu-bar__trigger--open' : '']"
          @click="openMenu = openMenu === 'help' ? null : 'help'"
          @mouseenter="openMenu && (openMenu = 'help')"
        >
          帮助(H)
        </button>

        <div
          v-if="openMenu === 'help'"
          role="menu"
          aria-label="帮助菜单"
          class="menu-bar__dropdown menu-bar__dropdown--help"
        >
          <button
            type="button"
            role="menuitem"
            class="menu-bar__menu-item"
            @click="
              openMenu = null;
              emit('openHelp');
            "
          >
            <span>关于</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Flag mode toggle for touch / single-click convenience -->
    <button
      type="button"
      :aria-pressed="flagMode"
      :class="['menu-bar__mode-toggle', flagMode ? 'menu-bar__mode-toggle--active' : '']"
      title="切换左键模式：排雷或插旗"
      @click="emit('toggleFlagMode')"
    >
      <FlagSvg v-if="flagMode" :size="12" />
      <MineSvg v-else :size="12" />
      <span>{{ flagMode ? '插旗模式' : '排雷模式' }}</span>
    </button>
  </div>
</template>

<style scoped>
.menu-bar button {
  font-family: inherit;
}

.menu-bar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #c0c0c0;
  padding: 2px 4px;
  border-bottom: 1px solid #808080;
  user-select: none;
  font-size: 12px;
}

.menu-bar__group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.menu-bar__item-wrap {
  position: relative;
}

.menu-bar__trigger {
  padding: 2px 8px;
  color: #000000;
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;
  background: none;
  border: none;
}

.menu-bar__trigger:focus-visible {
  outline: 1px dotted #000000;
}

.menu-bar__trigger--open {
  background-color: #000080;
  color: #ffffff;
}

.menu-bar__trigger:not(.menu-bar__trigger--open):hover {
  background-color: #dfdfdf;
}

.menu-bar__dropdown {
  position: absolute;
  left: 0;
  top: 100%;
  z-index: 40;
  padding: 4px 0;
  background-color: #c0c0c0;
  border: 2px solid;
  border-top-color: #ffffff;
  border-left-color: #ffffff;
  border-bottom-color: #404040;
  border-right-color: #404040;
  box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.4);
}

.menu-bar__dropdown--game {
  min-width: 168px;
}

.menu-bar__dropdown--help {
  min-width: 148px;
}

.menu-bar__menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 4px 16px;
  text-align: left;
  font-size: 12px;
  line-height: 18px;
  color: #000000;
  background: none;
  border: none;
  white-space: nowrap;
  cursor: pointer;
}

.menu-bar__menu-item:hover {
  background-color: #000080;
  color: #ffffff;
}

.menu-bar__hint {
  font-size: 11px;
  opacity: 0.75;
}

.menu-bar__hint--strong {
  opacity: 0.8;
}

.menu-bar__separator {
  margin: 4px 0;
  border-top: 1px solid #808080;
  border-bottom: 1px solid #ffffff;
}

.menu-bar__mode-toggle {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 1px 8px;
  font-size: 11px;
  white-space: nowrap;
  cursor: pointer;
  border: 1px solid;
  color: #000000;
  background-color: #c0c0c0;
  border-top-color: #ffffff;
  border-left-color: #ffffff;
  border-bottom-color: #808080;
  border-right-color: #808080;
}

.menu-bar__mode-toggle:not(.menu-bar__mode-toggle--active):hover {
  background-color: #d0d0d0;
}

.menu-bar__mode-toggle--active {
  background-color: #a8a8a8;
  font-weight: 600;
  border-top-color: #808080;
  border-left-color: #808080;
  border-bottom-color: #ffffff;
  border-right-color: #ffffff;
}
</style>
