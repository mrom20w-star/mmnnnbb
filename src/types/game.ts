export type DifficultyMode = '2x' | '3x';

export type GamePhase = 'IDLE' | 'PLAYING' | 'WON' | 'LOST';

export type TileOutcome = 'GOLD' | 'DYNAMITE';

export interface TileData {
  colIndex: number;
  outcome: TileOutcome;
  picked: boolean;
  revealed: boolean;
}

export interface RowData {
  rowIndex: number; // 0 = bottom (Row 1), 4 = top (Row 5)
  multiplier: number;
  tiles: TileData[];
}

export interface RoundHistoryItem {
  id: string;
  timestamp: string;
  difficulty: DifficultyMode;
  bet: number;
  payout: number;
  multiplierReached: number;
  rowsCleared: number;
  result: 'WON' | 'LOST';
}
