export type Screen = 'menu' | 'name-entry' | 'game' | 'leaderboard' | 'game-over';

export type Cell = string | null;
export type Board = Cell[][];

export type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export interface Piece {
  type: TetrominoType;
  rotation: number;
  shape: number[][];
  x: number;
  y: number;
  color: string;
}

export interface GameStats {
  score: number;
  lines: number;
  level: number;
  elapsedMs: number;
  bestScore: number;
}

export interface SessionResult {
  playerName: string;
  finalScore: number;
  levelReached: number;
  survivedTimeMs: number;
  datePlayed: string;
}

export interface LeaderboardEntry extends SessionResult {
  id?: string;
  createdAt?: number;
}

export interface GameOverData extends SessionResult {
  bestScore: number;
  leaderboardPosition?: number;
}
