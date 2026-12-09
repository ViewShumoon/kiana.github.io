<script setup lang="ts">
import type { CellState } from './minesweeper';
import FlagSvg from './FlagSvg.vue';
import MineSvg from './MineSvg.vue';
import WrongFlagMineSvg from './WrongFlagMineSvg.vue';

const props = defineProps<{
  board: CellState[][];
  tileSize: number;
  pressingCoord: { row: number; col: number } | null;
  isLost: boolean;
  flagMode: boolean;
}>();

const emit = defineEmits<{
  cellClick: [row: number, col: number];
  cellRightClick: [row: number, col: number];
  cellPressStart: [row: number, col: number];
  cellPressEnd: [];
}>();

const cols = computed(() => props.board[0]?.length ?? 0);
const iconSize = computed(() => Math.max(12, Math.floor(props.tileSize * 0.68)));

function isCellPressing(cell: CellState): boolean {
  return (
    !props.isLost &&
    !cell.revealed &&
    cell.mark !== 'flagged' &&
    !props.flagMode &&
    props.pressingCoord?.row === cell.row &&
    props.pressingCoord?.col === cell.col
  );
}

function getAriaLabel(cell: CellState): string {
  let state = '未翻开';
  if (cell.exploded) state = '引爆地雷';
  else if (cell.wrongFlag) state = '错误标记';
  else if (cell.revealed && cell.hasMine) state = '地雷';
  else if (cell.mark === 'flagged') state = '已插旗';
  else if (cell.mark === 'questioned') state = '问号标记';
  return `第 ${cell.row + 1} 行 第 ${cell.col + 1} 列，${state}`;
}

function handleMouseDown(e: MouseEvent, cell: CellState) {
  if (e.button === 0 && !props.isLost && !cell.revealed && cell.mark !== 'flagged' && !props.flagMode) {
    emit('cellPressStart', cell.row, cell.col);
  }
}

function handleMouseLeaveCell(cell: CellState) {
  if (props.pressingCoord?.row === cell.row && props.pressingCoord?.col === cell.col) {
    emit('cellPressEnd');
  }
}
</script>

<template>
  <div
    data-testid="mine-grid"
    class="mine-board"
    @mouseleave="emit('cellPressEnd')"
  >
    <div
      class="mine-board__grid"
      :style="{
        gridTemplateColumns: `repeat(${cols}, ${tileSize}px)`,
        width: `${cols * tileSize}px`,
      }"
    >
      <template v-for="rowCells in board" :key="rowCells[0]?.row">
        <button
          v-for="cell in rowCells"
          :key="`${cell.row}-${cell.col}`"
          type="button"
          :data-testid="`cell-${cell.row}-${cell.col}`"
          :data-row="cell.row"
          :data-col="cell.col"
          :data-exploded="cell.exploded ? 'true' : 'false'"
          :data-mine="cell.hasMine ? 'true' : 'false'"
          :data-mark="cell.mark"
          :aria-label="getAriaLabel(cell)"
          :style="{ width: `${tileSize}px`, height: `${tileSize}px` }"
          :class="[
            'mine-board__cell',
            cell.exploded ? 'mine-board__cell--exploded' : '',
            cell.revealed || isCellPressing(cell)
              ? 'mine-board__cell--sunken'
              : 'mine-board__cell--raised',
            isLost ? '' : 'mine-board__cell--clickable',
          ]"
          @mousedown="handleMouseDown($event, cell)"
          @mouseup="emit('cellPressEnd')"
          @mouseleave="handleMouseLeaveCell(cell)"
          @click="
            emit('cellPressEnd');
            emit('cellClick', cell.row, cell.col);
          "
          @contextmenu.prevent="
            emit('cellPressEnd');
            emit('cellRightClick', cell.row, cell.col);
          "
        >
          <WrongFlagMineSvg v-if="cell.wrongFlag" :size="iconSize" />
          <MineSvg v-else-if="cell.revealed && cell.hasMine" :size="iconSize" />
          <FlagSvg v-else-if="cell.mark === 'flagged'" :size="iconSize" />
          <span
            v-else-if="cell.mark === 'questioned'"
            class="mine-board__question"
            :style="{ fontSize: `${Math.max(12, Math.floor(tileSize * 0.62))}px` }"
          >
            ?
          </span>
        </button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.mine-board button {
  font-family: inherit;
}

.mine-board {
  max-width: 100%;
  overflow-x: auto;
  background-color: #c0c0c0;
  border: 3px solid;
  border-top-color: #808080;
  border-left-color: #808080;
  border-bottom-color: #ffffff;
  border-right-color: #ffffff;
}

.mine-board__grid {
  display: grid;
}

.mine-board__cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  margin: 0;
  user-select: none;
  background-color: #c0c0c0;
}

.mine-board__cell:focus-visible {
  outline: 1px dotted #000000;
}

.mine-board__cell--exploded {
  background-color: #ff0000;
}

.mine-board__cell--sunken {
  border: 1px solid #808080;
}

.mine-board__cell--raised {
  border: 2px solid;
  border-top-color: #ffffff;
  border-left-color: #ffffff;
  border-bottom-color: #808080;
  border-right-color: #808080;
}

.mine-board__cell--clickable {
  cursor: pointer;
}

.mine-board__question {
  font-weight: 700;
  color: #000000;
  line-height: 1;
}
</style>
