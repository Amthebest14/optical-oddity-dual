import { create } from 'zustand';

// ─── Types ────────────────────────────────────────────────────────────────────

export type InputMode = 'TOUCH' | 'CAMERA';
export type GamePhase = 'START' | 'PLAYING' | 'GAME_OVER';
export type FlashColor = 'green' | 'red' | null;

export interface GridItem {
  id: number;
  colorIndex: number; // index into PALETTE
}

export interface SessionEvent {
  type: 'HIT' | 'MISS';
  scannerIndex: number;
  oddIndex: number;
  score: number;
  strikes: number;
  timestamp: number;
}

export interface SessionResult {
  gameId: string;
  finalScore: number;
  finalStrikes: number;
  inputMode: InputMode | null;
  events: SessionEvent[];
  sessionStartTime: number;
  sessionEndTime: number;
  sessionDurationMs: number;
}

// ─── Palette (neon cell colors per round) ─────────────────────────────────────

export const PALETTE: string[] = [
  '#00f5ff', // cyan
  '#ff2d55', // pink-red
  '#bf5af2', // purple
  '#ffd60a', // yellow
  '#30d158', // green
  '#ff6b00', // orange
  '#0a84ff', // blue
  '#ff375f', // hot pink
  '#5e5ce6', // indigo
  '#32ade6', // sky
];

// ─── Grid generation ──────────────────────────────────────────────────────────

let roundColorIndex = 0;

function generateGrid(score: number): { gridItems: GridItem[]; oddIndex: number; colorIndex: number } {
  // Cycle through palette, advancing faster at higher scores
  roundColorIndex = (roundColorIndex + 1 + Math.floor(score / 3)) % PALETTE.length;
  const colorIndex = roundColorIndex;
  const oddIndex = Math.floor(Math.random() * 9);
  const gridItems: GridItem[] = Array.from({ length: 9 }, (_, i) => ({
    id: i,
    colorIndex,
  }));
  return { gridItems, oddIndex, colorIndex };
}

// ─── Store ────────────────────────────────────────────────────────────────────

const MAX_STRIKES = 3;
const BASE_SPEED = 500;
const SPEED_DECREMENT = 25;
const MIN_SPEED = 100;

interface GameState {
  phase: GamePhase;
  inputMode: InputMode | null;
  score: number;
  strikes: number;
  gridItems: GridItem[];
  oddIndex: number;
  scannerIndex: number;
  scanSpeed: number;
  flashColor: FlashColor;
  sessionLog: SessionEvent[];
  sessionStartTime: number;

  // actions
  selectMode: (mode: InputMode) => void;
  setScannerIndex: (i: number) => void;
  handleAction: () => void;
  clearFlash: () => void;
  restartGame: () => void;
}

const initialGrid = generateGrid(0);

export const useGameStore = create<GameState>((set, get) => ({
  // ── State ─────────────────────────────────────────────────────────────────
  phase: 'START',
  inputMode: null,
  score: 0,
  strikes: 0,
  gridItems: initialGrid.gridItems,
  oddIndex: initialGrid.oddIndex,
  scannerIndex: 0,
  scanSpeed: BASE_SPEED,
  flashColor: null,
  sessionLog: [],
  sessionStartTime: 0,

  // ── Actions ───────────────────────────────────────────────────────────────

  selectMode: (mode) => {
    set({
      inputMode: mode,
      phase: 'PLAYING',
      sessionStartTime: Date.now(),
    });
  },

  setScannerIndex: (i) => set({ scannerIndex: i }),

  handleAction: () => {
    const { scannerIndex, oddIndex, score, strikes, sessionLog, inputMode, sessionStartTime, scanSpeed } = get();

    const isHit = scannerIndex === oddIndex;
    const event: SessionEvent = {
      type: isHit ? 'HIT' : 'MISS',
      scannerIndex,
      oddIndex,
      score: isHit ? score + 1 : score,
      strikes: isHit ? strikes : strikes + 1,
      timestamp: Date.now(),
    };

    if (isHit) {
      const newScore = score + 1;
      const newSpeed = Math.max(MIN_SPEED, scanSpeed - SPEED_DECREMENT);
      const { gridItems, oddIndex: newOdd } = generateGrid(newScore);
      set({
        score: newScore,
        scanSpeed: newSpeed,
        gridItems,
        oddIndex: newOdd,
        flashColor: 'green',
        sessionLog: [...sessionLog, event],
      });
    } else {
      const newStrikes = strikes + 1;
      const isGameOver = newStrikes >= MAX_STRIKES;

      if (isGameOver) {
        const endTime = Date.now();
        const result: SessionResult = {
          gameId: `oo-${sessionStartTime}`,
          finalScore: score,
          finalStrikes: newStrikes,
          inputMode,
          events: [...sessionLog, event],
          sessionStartTime,
          sessionEndTime: endTime,
          sessionDurationMs: endTime - sessionStartTime,
        };
        console.log('=== OPTICAL ODDITY — SessionResult ===');
        console.log(JSON.stringify(result, null, 2));
        set({
          strikes: newStrikes,
          phase: 'GAME_OVER',
          flashColor: 'red',
          sessionLog: [...sessionLog, event],
        });
      } else {
        set({
          strikes: newStrikes,
          flashColor: 'red',
          sessionLog: [...sessionLog, event],
        });
      }
    }
  },

  clearFlash: () => set({ flashColor: null }),

  restartGame: () => {
    roundColorIndex = 0;
    const { gridItems, oddIndex } = generateGrid(0);
    set({
      phase: 'START',
      inputMode: null,
      score: 0,
      strikes: 0,
      gridItems,
      oddIndex,
      scannerIndex: 0,
      scanSpeed: BASE_SPEED,
      flashColor: null,
      sessionLog: [],
      sessionStartTime: 0,
    });
  },
}));
