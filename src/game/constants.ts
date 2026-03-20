import { TetrominoType } from '../types';

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;
export const BASE_DROP_INTERVAL = 800;
export const MIN_DROP_INTERVAL = 110;
export const LINES_PER_LEVEL = 10;

export const COLORS: Record<TetrominoType, string> = {
  I: '#30d5ff',
  O: '#ffe44d',
  T: '#c56dff',
  S: '#69ff8f',
  Z: '#ff6b7f',
  J: '#5d8cff',
  L: '#ffac4d',
};

export const TETROMINO_SHAPES: Record<TetrominoType, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

export const SCORE_BY_LINES: Record<number, number> = {
  1: 100,
  2: 300,
  3: 500,
  4: 800,
};
