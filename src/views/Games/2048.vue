<template>
    <div class="p2048-root">
        <n-h1 class="p2048-title">Prime 2048<n-text depth="3"></n-text>
        </n-h1>

        <n-grid cols="1 m:3" responsive="screen" x-gap="16" y-gap="16">
            <!-- 棋盘 -->
            <n-gi span="1 m:2">
                <n-card>
                    <div class="p2048-board" @touchstart="onTouchStart" @touchend="onTouchEnd">
                        <div v-for="(row, r) in grid" :key="'row' + r" class="p2048-row">
                            <div v-for="(v, c) in row" :key="'cell' + c" class="p2048-cell">
                                <div
                                    v-if="v"
                                    :key="v + '-' + moveCount"
                                    class="p2048-tile"
                                    :class="[
                                        'len-' + String(v).length,
                                        { 'is-pop': isPopped(r, c) },
                                        { 'is-golden': v >= 512 },
                                    ]"
                                    :style="{ background: tileColor(v).bg, color: tileColor(v).fg }"
                                >
                                    {{ v }}
                                </div>
                            </div>
                        </div>

                        <!-- 胜利 / 失败遮罩 -->
                        <div v-if="won || over" class="p2048-overlay">
                            <n-h2 class="p2048-overlay-title">{{ won ? '达成 2048！' : '游戏结束' }}</n-h2>
                            <n-space justify="center">
                                <n-button v-if="won" secondary round @click="continueGame">继续游戏</n-button>
                                <n-button type="primary" round @click="restart">再来一局</n-button>
                            </n-space>
                        </div>
                    </div>

                    <!-- 触屏方向键 -->
                    <!-- <div class="p2048-dpad">
                        <n-grid cols="3" :x-gap="8" :y-gap="8">
                            <n-gi />
                            <n-gi><n-button block strong secondary @click="move('up')">↑</n-button></n-gi>
                            <n-gi />
                            <n-gi><n-button block strong secondary @click="move('left')">←</n-button></n-gi>
                            <n-gi><n-button block strong secondary @click="move('down')">↓</n-button></n-gi>
                            <n-gi><n-button block strong secondary @click="move('right')">→</n-button></n-gi>
                        </n-grid>
                    </div> -->
                </n-card>
            </n-gi>

            <!-- 侧栏 -->
            <n-gi>
                <n-space vertical size="large">
                    <n-card>
                        <n-grid cols="2">
                            <n-gi><n-statistic label="得分" :value="score" /></n-gi>
                            <n-gi><n-statistic label="最高分" :value="best" /></n-gi>
                        </n-grid>
                        <n-button class="p2048-new" type="primary" block round @click="restart">新游戏</n-button>
                    </n-card>

                    <n-card title="玩法">
                        <n-space vertical>
                            <n-text depth="2">
                                方向键 / WASD / 滑动屏幕移动方块，相同的数撞到一起时会合并。
                            </n-text>
                        </n-space>
                    </n-card>
                </n-space>
            </n-gi>
        </n-grid>
    </div>
</template>

<script setup lang="ts">
/**
 * 质数版 2048。
 *
 * 与经典 2048 唯一的区别：每次移动后新冒出来的方块不再是 2 或 4，
 * 而是从 2、3、5、7 里按权重随机抽一个质数。
 * 合并规则不变：两个相同的数相撞合并为它的两倍（所以 3+3=6、11+11=22，
 * 合并出来的数不一定是质数）。2048 = 2^11，只有从 2 一路翻倍才能精确达成。
 */

const SIZE = 4
const BEST_KEY = 'prime-2048-best'

// 新方块候选：全部是质数，越小的出现概率越高
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19]
const PRIME_WEIGHTS = [17, 23, 17, 11, 9, 7, 5, 3]

const TILE_COLORS: Record<number, { bg: string; fg: string }> = {
    2: { bg: '#f87171', fg: '#ffffff' },
    3: { bg: '#fb923c', fg: '#ffffff' },
    4: { bg: '#cbd5e1', fg: '#334155' },
    5: { bg: '#facc15', fg: '#3b2f04' },
    6: { bg: '#94a3b8', fg: '#ffffff' },
    7: { bg: '#4ade80', fg: '#05300f' },
    8: { bg: '#64748b', fg: '#ffffff' },
    11: { bg: '#22d3ee', fg: '#083344' },
    13: { bg: '#60a5fa', fg: '#ffffff' },
    17: { bg: '#c084fc', fg: '#3b0764' },
    19: { bg: '#f472b6', fg: '#500724' },
}

function tileColor(v: number) {
    return TILE_COLORS[v] ?? { bg: '#f59e0b', fg: '#451a03' } // 128 及以上统一金色
}

const grid = ref<number[][]>([])
const score = ref(0)
const best = ref(Number(localStorage.getItem(BEST_KEY) ?? 0))
const won = ref(false)
const over = ref(false)
const moveCount = ref(0) // 每次有效移动 +1，用于重触发方块动画
const popped = ref<Set<string>>(new Set()) // 本次移动中新生成 / 刚合并的格子

function emptyGrid(): number[][] {
    return Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0))
}

function pickPrime(): number {
    const total = PRIME_WEIGHTS.reduce((a, b) => a + b, 0)
    let roll = Math.random() * total
    for (let i = 0; i < PRIMES.length; i++) {
        roll -= PRIME_WEIGHTS[i]
        if (roll <= 0) return PRIMES[i]
    }
    return PRIMES[0]
}

function spawn() {
    const empties: [number, number][] = []
    grid.value.forEach((row, r) => row.forEach((v, c) => !v && empties.push([r, c])))
    if (!empties.length) return
    const [r, c] = empties[Math.floor(Math.random() * empties.length)]
    grid.value[r][c] = pickPrime()
    popped.value.add(`${r},${c}`)
}

// 一行（按移动方向排好序的值）压实 + 合并，每个值每回合最多合并一次
function slideLine(vals: number[]) {
    const nums = vals.filter((v) => v)
    const line: number[] = []
    const mergedIdx: number[] = []
    let gained = 0
    for (let i = 0; i < nums.length; i++) {
        if (i + 1 < nums.length && nums[i] === nums[i + 1]) {
            const merged = nums[i] * 2
            line.push(merged)
            mergedIdx.push(line.length - 1)
            gained += merged
            i++
        } else {
            line.push(nums[i])
        }
    }
    while (line.length < SIZE) line.push(0)
    return { line, gained, mergedIdx }
}

type Dir = 'up' | 'down' | 'left' | 'right'

// 按方向取出每条线的格子坐标（j 为沿线滑动顺序）
function lineCells(dir: Dir, i: number, j: number): [number, number] {
    if (dir === 'left') return [i, j]
    if (dir === 'right') return [i, SIZE - 1 - j]
    if (dir === 'up') return [j, i]
    return [SIZE - 1 - j, i]
}

function move(dir: Dir) {
    if (over.value || won.value) return
    const next = emptyGrid()
    const mergedSet = new Set<string>()
    let moved = false
    let gained = 0

    for (let i = 0; i < SIZE; i++) {
        const cells = Array.from({ length: SIZE }, (_, j) => lineCells(dir, i, j))
        const vals = cells.map(([r, c]) => grid.value[r][c])
        const slid = slideLine(vals)
        gained += slid.gained
        slid.mergedIdx.forEach((j) => {
            const [r, c] = cells[j]
            mergedSet.add(`${r},${c}`)
        })
        slid.line.forEach((v, j) => {
            const [r, c] = cells[j]
            next[r][c] = v
            if (v !== vals[j]) moved = true
        })
    }
    if (!moved) return

    grid.value = next
    score.value += gained
    if (score.value > best.value) {
        best.value = score.value
        localStorage.setItem(BEST_KEY, String(best.value))
    }
    moveCount.value++
    popped.value = mergedSet
    spawn()
    checkState()
}

function checkState() {
    if (!won.value && grid.value.some((row) => row.some((v) => v === 2048))) {
        won.value = true
        return
    }
    // 没有空格且没有任何相邻同数，就动不了了
    const g = grid.value
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (!g[r][c]) return
            if (c + 1 < SIZE && g[r][c] === g[r][c + 1]) return
            if (r + 1 < SIZE && g[r][c] === g[r + 1][c]) return
        }
    }
    over.value = true
}

function isPopped(r: number, c: number) {
    return popped.value.has(`${r},${c}`)
}

function restart() {
    grid.value = emptyGrid()
    score.value = 0
    won.value = false
    over.value = false
    moveCount.value++
    popped.value = new Set()
    spawn()
    spawn()
}

function continueGame() {
    won.value = false
}

const KEY_DIRS: Record<string, Dir> = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    a: 'left',
    d: 'right',
    w: 'up',
    s: 'down',
}

function onKey(e: KeyboardEvent) {
    const dir = KEY_DIRS[e.key] ?? KEY_DIRS[e.key.toLowerCase()]
    if (!dir) return
    e.preventDefault()
    move(dir)
}

let touchStart: { x: number; y: number } | null = null

function onTouchStart(e: TouchEvent) {
    const t = e.touches[0]
    touchStart = { x: t.clientX, y: t.clientY }
}

function onTouchEnd(e: TouchEvent) {
    if (!touchStart) return
    const t = e.changedTouches[0]
    const dx = t.clientX - touchStart.x
    const dy = t.clientY - touchStart.y
    touchStart = null
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return // 太短按点击处理
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
}

onMounted(() => {
    window.addEventListener('keydown', onKey)
    restart()
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKey)
})
</script>

<style scoped>
.p2048-root {
    padding: 16px;
    max-width: 960px;
    margin: 0 auto;
}

.p2048-title {
    margin-bottom: 16px !important;
}

.p2048-board {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 2.5%;
    padding: 2.5%;
    border-radius: 8px;
    background: rgba(128, 128, 128, 0.18);
    aspect-ratio: 1;
    touch-action: none;
}

.p2048-row {
    display: flex;
    gap: 2.5%;
    flex: 1;
    min-height: 0;
}

.p2048-cell {
    flex: 1;
    border-radius: 6px;
    background: rgba(128, 128, 128, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;
}

.p2048-tile {
    width: 100%;
    height: 100%;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    line-height: 1;
}

.p2048-tile.len-1 {
    font-size: clamp(20px, 7vw, 42px);
}
.p2048-tile.len-2 {
    font-size: clamp(16px, 5.5vw, 34px);
}
.p2048-tile.len-3 {
    font-size: clamp(13px, 4.5vw, 26px);
}
.p2048-tile.len-4 {
    font-size: clamp(11px, 3.6vw, 22px);
}

.p2048-tile.is-pop {
    animation: p2048-pop 0.18s ease-out;
}

.p2048-tile.is-golden {
    box-shadow: 0 0 12px rgba(245, 158, 11, 0.6);
}

@keyframes p2048-pop {
    from {
        transform: scale(0.4);
    }
    to {
        transform: scale(1);
    }
}

.p2048-overlay {
    position: absolute;
    inset: 0;
    z-index: 2;
    border-radius: 8px;
    background: rgba(15, 23, 42, 0.65);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.p2048-overlay-title {
    color: #fff !important;
    margin: 0 !important;
}

.p2048-dpad {
    margin-top: 16px;
    max-width: 240px;
    margin-left: auto;
    margin-right: auto;
}

.p2048-new {
    margin-top: 12px;
}
</style>
