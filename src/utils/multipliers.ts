import { DifficultyMode } from '../types/game';

export function getRowMultipliers(mode: DifficultyMode): number[] {
  if (mode === '2x') {
    return [2, 4, 8, 16, 32];
  }
  return [3, 9, 27, 81, 243];
}
