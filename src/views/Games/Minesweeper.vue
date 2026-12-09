<template>
    <div class="ms-root">
        <main class="ms-stage">
            <section aria-label="Windows 扫雷游戏窗口" class="ms-window">
                <!-- Classic Title Bar -->
                <div class="ms-titlebar">
                    <div class="ms-title-group">
                        <div class="ms-title-icon">
                            <MineSvg :size="13" />
                        </div>
                        <h1 class="ms-title">扫雷</h1>
                    </div>
                </div>

                <!-- Menu Bar -->
                <MenuBar
                    :active-difficulty="game.config.key"
                    :marks-enabled="game.marksEnabled"
                    :sound-enabled="soundEnabled"
                    :flag-mode="flagMode"
                    @new-game="handleReset()"
                    @select-difficulty="handleSelectDifficulty"
                    @open-custom="showCustomDialog = true"
                    @toggle-marks="handleToggleMarks"
                    @toggle-sound="soundEnabled = !soundEnabled"
                    @toggle-flag-mode="flagMode = !flagMode"
                    @open-help="showHelpDialog = true"
                />

                <!-- Outer Beveled Game Frame -->
                <div class="ms-field-frame">
                    <!-- Top HUD Header -->
                    <div class="ms-hud">
                        <LedDisplay :value="remainingMines" label="剩余地雷数" test-id="mine-counter" />

                        <button
                            type="button"
                            data-start="true"
                            data-testid="smiley-reset"
                            :aria-label="isLost ? '踩到地雷，点击重新开始' : '重新开始游戏'"
                            class="ms-smiley-btn"
                            @click="handleReset()"
                        >
                            <SmileySvg :mood="smileyMood" />
                        </button>

                        <LedDisplay :value="game.elapsedSeconds" label="计时器(秒)" test-id="timer-display" />
                    </div>

                    <!-- Minefield Grid -->
                    <MineBoard
                        :board="game.board"
                        :tile-size="tileSize"
                        :pressing-coord="pressingCoord"
                        :is-lost="isLost"
                        :flag-mode="flagMode"
                        @cell-click="handleCellClick"
                        @cell-right-click="handleCellRightClick"
                        @cell-press-start="(row, col) => (pressingCoord = { row, col })"
                        @cell-press-end="pressingCoord = null"
                    />
                </div>

                <!-- Classic Sunken Status Strip -->
                <!-- <div data-testid="game-status-bar" class="ms-status">
                    <span class="ms-status__size">
                        {{ game.config.label }} ({{ game.config.rows }}×{{ game.config.cols }} ·
                        {{ game.config.mines }}雷)
                    </span>
                    <span :class="['ms-status__hint', isLost ? 'ms-status__hint--lost' : '']">
                        {{ isLost ? '踩到地雷！点笑脸重开' : '左键排雷 · 右键插旗' }}
                    </span>
                </div> -->
            </section>
        </main>

        <CustomDialog
            v-if="showCustomDialog"
            :current-config="game.config"
            @apply="
                (cfg) => {
                    showCustomDialog = false;
                    handleReset(cfg);
                }
            "
            @close="showCustomDialog = false"
        />

        <HelpDialog v-if="showHelpDialog" @close="showHelpDialog = false" />
    </div>
</template>

<script setup lang="ts">
/**
 * 扫雷（移植自 Minesweeper-temp）。
 *
 * 经典 Windows 风格的扫雷页面；原版基于 Tailwind，此处已全部改写为
 * scoped CSS，避免与主项目全局引入的 bootstrap utilities 类名冲突。
 */
import type { SmileyMood } from './minesweeper/SmileySvg.vue';
import {
    DIFFICULTY_PRESETS,
    type DifficultyConfig,
    type DifficultyKey,
    type GameState,
    clickCell,
    createInitialGameState,
    getRemainingMinesDisplay,
    tickTimer,
    toggleCellMark,
} from './minesweeper/minesweeper';
import { playExplosionSound, playFlagSound, playTickSound } from './minesweeper/sound';
import CustomDialog from './minesweeper/CustomDialog.vue';
import HelpDialog from './minesweeper/HelpDialog.vue';
import LedDisplay from './minesweeper/LedDisplay.vue';
import MenuBar from './minesweeper/MenuBar.vue';
import MineBoard from './minesweeper/MineBoard.vue';
import MineSvg from './minesweeper/MineSvg.vue';
import SmileySvg from './minesweeper/SmileySvg.vue';

const game = ref<GameState>(createInitialGameState(DIFFICULTY_PRESETS.beginner, true));
const pressingCoord = ref<{ row: number; col: number } | null>(null);
const soundEnabled = ref(true);
const flagMode = ref(false);
const showCustomDialog = ref(false);
const showHelpDialog = ref(false);

const isLost = computed(() => game.value.status === 'lost');
const remainingMines = computed(() => getRemainingMinesDisplay(game.value));

const tileSize = computed(() => {
    if (game.value.config.cols <= 10) return 28;
    if (game.value.config.cols <= 18) return 24;
    return 22;
});

const smileyMood = computed<SmileyMood>(() =>
    isLost.value ? 'lost' : pressingCoord.value ? 'pressing' : 'ready'
);

watch(
    isLost,
    (lost) => {
        document.body.dataset.state = lost ? 'gameover' : 'playing';
    },
    { immediate: true }
);

let timerHandle: number | null = null;

function stopTimer() {
    if (timerHandle !== null) {
        window.clearInterval(timerHandle);
        timerHandle = null;
    }
}

watch(
    () => game.value.status,
    (status) => {
        stopTimer();
        if (status === 'playing') {
            timerHandle = window.setInterval(() => {
                if (game.value.status !== 'playing') return;
                playTickSound(soundEnabled.value);
                game.value = tickTimer(game.value);
            }, 1000);
        }
    }
);

function handleReset(nextConfig?: DifficultyConfig) {
    pressingCoord.value = null;
    game.value = createInitialGameState(nextConfig ?? game.value.config, game.value.marksEnabled);
}

function handleSelectDifficulty(key: Exclude<DifficultyKey, 'custom'>) {
    handleReset(DIFFICULTY_PRESETS[key]);
}

function handleCellClick(row: number, col: number) {
    if (game.value.status === 'lost') return;
    if (flagMode.value) {
        const next = toggleCellMark(game.value, row, col);
        if (next !== game.value) {
            playFlagSound(soundEnabled.value);
            game.value = next;
        }
        return;
    }
    const next = clickCell(game.value, row, col);
    if (next.status === 'lost') {
        playExplosionSound(soundEnabled.value);
    }
    game.value = next;
}

function handleCellRightClick(row: number, col: number) {
    if (game.value.status === 'lost') return;
    const next = toggleCellMark(game.value, row, col);
    if (next !== game.value) {
        playFlagSound(soundEnabled.value);
        game.value = next;
    }
}

function handleToggleMarks() {
    game.value = { ...game.value, marksEnabled: !game.value.marksEnabled };
}

function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'F2') {
        e.preventDefault();
        handleReset();
    } else if (e.key === 'Escape') {
        showCustomDialog.value = false;
        showHelpDialog.value = false;
    }
}

function onWindowBlur() {
    pressingCoord.value = null;
}

onMounted(() => {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onWindowBlur);
});

onUnmounted(() => {
    stopTimer();
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('blur', onWindowBlur);
    delete document.body.dataset.state;
});
</script>

<style scoped>
.ms-root {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 100vh;
    background-color: #008080;
    user-select: none;
    font-family: "Tahoma", "Microsoft YaHei", "PingFang SC", "SimSun", sans-serif;
    color: #000000;
}

.ms-root button {
    font-family: inherit;
}

.ms-stage {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px;
    overflow: hidden;
}

@media (min-width: 640px) {
    .ms-stage {
        padding: 24px;
    }
}

.ms-window {
    max-width: calc(100vw - 16px);
    padding: 3px;
    background-color: #c0c0c0;
    border: 2px solid;
    border-top-color: #ffffff;
    border-left-color: #ffffff;
    border-bottom-color: #404040;
    border-right-color: #404040;
    box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.45);
}

.ms-titlebar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 4px 8px;
    background-color: #000080;
    color: #ffffff;
}

.ms-title-group {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
}

.ms-title-icon {
    padding: 2px;
    background-color: #c0c0c0;
    border: 1px solid #ffffff;
    flex-shrink: 0;
}

.ms-title {
    margin: 0;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.ms-title-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
}

.ms-win-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 16px;
    padding: 0;
    background-color: #c0c0c0;
    color: #000000;
    font-size: 11px;
    font-weight: 700;
    line-height: 1;
    border: 1px solid;
    border-top-color: #ffffff;
    border-left-color: #ffffff;
    border-bottom-color: #404040;
    border-right-color: #404040;
    cursor: pointer;
}

.ms-win-btn:active {
    border-top-color: #404040;
    border-left-color: #404040;
}

.ms-field-frame {
    padding: 8px;
    background-color: #c0c0c0;
    border: 2px solid;
    border-top-color: #ffffff;
    border-left-color: #ffffff;
    border-bottom-color: #808080;
    border-right-color: #808080;
}

.ms-hud {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
    padding: 6px 8px;
    background-color: #c0c0c0;
    border: 2px solid;
    border-top-color: #808080;
    border-left-color: #808080;
    border-bottom-color: #ffffff;
    border-right-color: #ffffff;
}

.ms-smiley-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
    background-color: #c0c0c0;
    border: 2px solid;
    border-top-color: #ffffff;
    border-left-color: #ffffff;
    border-bottom-color: #808080;
    border-right-color: #808080;
    cursor: pointer;
    flex-shrink: 0;
}

.ms-smiley-btn:active {
    border-top-color: #808080;
    border-left-color: #808080;
    border-bottom-color: #ffffff;
    border-right-color: #ffffff;
}

.ms-status {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 3px;
    padding: 3px 8px;
    background-color: #c0c0c0;
    border: 1px solid;
    border-top-color: #808080;
    border-left-color: #808080;
    border-bottom-color: #ffffff;
    border-right-color: #ffffff;
    font-size: 11px;
    color: #222222;
}

.ms-status__size {
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
}

.ms-status__hint {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.ms-status__hint--lost {
    color: #b00000;
    font-weight: 700;
}
</style>
