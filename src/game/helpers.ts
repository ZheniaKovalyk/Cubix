import { BOARD_HEIGHT, BOARD_WIDTH, COLORS, TETROMINO_SHAPES } from './constants';
import { Board, Piece, TetrominoType } from '../types';

export const createEmptyBoard = (): Board =>
  Array.from({ length: BOARD_HEIGHT }, () => Array.from({ length: BOARD_WIDTH }, () => null));

export const rotateMatrix = (matrix: number[][]): number[][] =>
  matrix[0].map((_, index) => matrix.map((row) => row[index]).reverse());

export const randomTetrominoType = (): TetrominoType => {
  const types = Object.keys(TETROMINO_SHAPES) as TetrominoType[];
  return types[Math.floor(Math.random() * types.length)];
};

export const createPiece = (type = randomTetrominoType()): Piece => {
  const shape = TETROMINO_SHAPES[type].map((row) => [...row]);
  const width = shape[0].length;
  return {
    type,
    rotation: 0,
    shape,
    x: Math.floor((BOARD_WIDTH - width) / 2),
    y: 0,
    color: COLORS[type],
  };
};

export const isValidMove = (board: Board, piece: Piece, deltaX = 0, deltaY = 0, shape = piece.shape): boolean => {
  for (let y = 0; y < shape.length; y += 1) {
    for (let x = 0; x < shape[y].length; x += 1) {
      if (!shape[y][x]) continue;

      const nextX = piece.x + x + deltaX;
      const nextY = piece.y + y + deltaY;

      if (nextX < 0 || nextX >= BOARD_WIDTH || nextY >= BOARD_HEIGHT) {
        return false;
      }

      if (nextY >= 0 && board[nextY][nextX]) {
        return false;
      }
    }
  }

  return true;
};

export const mergePieceIntoBoard = (board: Board, piece: Piece): Board => {
  const nextBoard = board.map((row) => [...row]);
  piece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (!value) return;
      const targetY = piece.y + y;
      const targetX = piece.x + x;
      if (targetY >= 0) {
        nextBoard[targetY][targetX] = piece.color;
      }
    });
  });
  return nextBoard;
};

export const clearFullRows = (board: Board): { board: Board; clearedRows: number[] } => {
  const remainingRows = board.filter((row) => row.some((cell) => !cell));
  const clearedCount = BOARD_HEIGHT - remainingRows.length;
  const clearedRows = board
    .map((row, index) => (row.every((cell) => Boolean(cell)) ? index : -1))
    .filter((index) => index >= 0);

  const newRows = Array.from({ length: clearedCount }, () => Array.from({ length: BOARD_WIDTH }, () => null));
  return {
    board: [...newRows, ...remainingRows],
    clearedRows,
  };
};

export const getOverlayBoard = (board: Board, piece: Piece): Board => {
  const overlay = board.map((row) => [...row]);
  piece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (!value) return;
      const targetY = piece.y + y;
      const targetX = piece.x + x;
      if (targetY >= 0 && targetY < BOARD_HEIGHT && targetX >= 0 && targetX < BOARD_WIDTH) {
        overlay[targetY][targetX] = piece.color;
      }
    });
  });
  return overlay;
};

export const formatDuration = (milliseconds: number): string => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};
