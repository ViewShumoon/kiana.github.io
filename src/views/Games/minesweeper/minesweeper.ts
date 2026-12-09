export type DifficultyKey = 'beginner' | 'intermediate' | 'expert' | 'custom';

export interface DifficultyConfig {
  key: DifficultyKey;
  label: string;
  rows: number;
  cols: number;
  mines: number;
}

export const DIFFICULTY_PRESETS: Record<Exclude<DifficultyKey, 'custom'>, DifficultyConfig> = {
  beginner: {
    key: 'beginner',
    label: '初级',
    rows: 9,
    cols: 9,
    mines: 10,
  },
  intermediate: {
    key: 'intermediate',
    label: '中级',
    rows: 16,
    cols: 16,
    mines: 40,
  },
  expert: {
    key: 'expert',
    label: '高级',
    rows: 16,
    cols: 30,
    mines: 99,
  },
};

export type CellMark = 'none' | 'flagged' | 'questioned';

export interface CellState {
  row: number;
  col: number;
  hasMine: boolean;
  revealed: boolean;
  exploded: boolean;
  wrongFlag: boolean;
  mark: CellMark;
  adjacentMines: number;
}

export type GameStatus = 'ready' | 'playing' | 'lost';

export interface GameState {
  config: DifficultyConfig;
  board: CellState[][];
  status: GameStatus;
  flagCount: number;
  elapsedSeconds: number;
  marksEnabled: boolean;
  triggeredCoord: { row: number; col: number } | null;
}

export function clampCustomConfig(rowsInput: number, colsInput: number, minesInput: number): DifficultyConfig {
  const rows = Math.max(9, Math.min(24, Math.floor(Number.isFinite(rowsInput) ? rowsInput : 9)));
  const cols = Math.max(9, Math.min(30, Math.floor(Number.isFinite(colsInput) ? colsInput : 9)));
  const maxMines = Math.max(1, rows * cols - 1);
  const mines = Math.max(1, Math.min(maxMines, Math.floor(Number.isFinite(minesInput) ? minesInput : 10)));
  return {
    key: 'custom',
    label: '自定义',
    rows,
    cols,
    mines,
  };
}

export function createEmptyBoard(rows: number, cols: number): CellState[][] {
  const board: CellState[][] = [];
  for (let r = 0; r < rows; r++) {
    const rowCells: CellState[] = [];
    for (let c = 0; c < cols; c++) {
      rowCells.push({
        row: r,
        col: c,
        hasMine: false,
        revealed: false,
        exploded: false,
        wrongFlag: false,
        mark: 'none',
        adjacentMines: 0,
      });
    }
    board.push(rowCells);
  }
  return board;
}

export function createInitialGameState(
  config: DifficultyConfig = DIFFICULTY_PRESETS.beginner,
  marksEnabled = true
): GameState {
  return {
    config,
    board: createEmptyBoard(config.rows, config.cols),
    status: 'ready',
    flagCount: 0,
    elapsedSeconds: 0,
    marksEnabled,
    triggeredCoord: null,
  };
}

export function getRemainingMinesDisplay(state: GameState): number {
  return state.config.mines - state.flagCount;
}

export function toggleCellMark(state: GameState, row: number, col: number): GameState {
  if (state.status === 'lost') {
    return state;
  }
  const target = state.board[row]?.[col];
  if (!target || target.revealed) {
    return state;
  }

  let nextMark: CellMark = 'none';
  let flagDelta = 0;

  if (target.mark === 'none') {
    nextMark = 'flagged';
    flagDelta = 1;
  } else if (target.mark === 'flagged') {
    nextMark = state.marksEnabled ? 'questioned' : 'none';
    flagDelta = -1;
  } else {
    nextMark = 'none';
  }

  const nextBoard = state.board.map((r, rIdx) =>
    rIdx === row
      ? r.map((cell, cIdx) => (cIdx === col ? { ...cell, mark: nextMark } : cell))
      : r
  );

  return {
    ...state,
    status: state.status === 'ready' ? 'playing' : state.status,
    board: nextBoard,
    flagCount: state.flagCount + flagDelta,
  };
}

/**
 * Generates mines ONLY upon clicking, and ALWAYS places a mine directly
 * at the clicked (row, col) coordinate, causing immediate Game Over
 * regardless of difficulty.
 */
export function clickCell(
  state: GameState,
  row: number,
  col: number,
  rng: () => number = Math.random
): GameState {
  if (state.status === 'lost') {
    return state;
  }
  const target = state.board[row]?.[col];
  if (!target || target.revealed || target.mark === 'flagged') {
    return state;
  }

  const { rows, cols, mines } = state.config;
  const totalCells = rows * cols;
  const targetMineCount = Math.max(1, Math.min(mines, totalCells));

  // Uniformly sample the remaining (targetMineCount - 1) mines across all other cells,
  // completely independent of whether any cell is flagged or questioned.
  const otherCoords: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r !== row || c !== col) {
        otherCoords.push({ r, c });
      }
    }
  }

  for (let i = otherCoords.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = otherCoords[i];
    otherCoords[i] = otherCoords[j];
    otherCoords[j] = tmp;
  }

  const mineSet = new Set<string>([`${row},${col}`]);
  const remainingMines = Math.min(targetMineCount - 1, otherCoords.length);
  for (let i = 0; i < remainingMines; i++) {
    mineSet.add(`${otherCoords[i].r},${otherCoords[i].c}`);
  }

  // Reveal clicked exploded mine, all other mines (unless flagged), and mark wrong flags
  const nextBoard = state.board.map((rCells, rIdx) =>
    rCells.map((cell, cIdx) => {
      const isClicked = rIdx === row && cIdx === col;
      const hasMine = mineSet.has(`${rIdx},${cIdx}`);
      const isFlagged = cell.mark === 'flagged';

      if (isClicked) {
        return {
          ...cell,
          hasMine: true,
          revealed: true,
          exploded: true,
          wrongFlag: false,
          mark: 'none' as CellMark,
        };
      }

      if (isFlagged && !hasMine) {
        return {
          ...cell,
          hasMine: false,
          revealed: true,
          exploded: false,
          wrongFlag: true,
        };
      }

      if (hasMine && !isFlagged) {
        return {
          ...cell,
          hasMine: true,
          revealed: true,
          exploded: false,
          wrongFlag: false,
        };
      }

      return {
        ...cell,
        hasMine,
      };
    })
  );

  return {
    ...state,
    board: nextBoard,
    status: 'lost',
    triggeredCoord: { row, col },
  };
}

export function tickTimer(state: GameState): GameState {
  if (state.status !== 'playing') {
    return state;
  }
  if (state.elapsedSeconds >= 999) {
    return state;
  }
  return {
    ...state,
    elapsedSeconds: state.elapsedSeconds + 1,
  };
}

export function countPlacedMines(state: GameState): number {
  let count = 0;
  for (const row of state.board) {
    for (const cell of row) {
      if (cell.hasMine) count++;
    }
  }
  return count;
}
