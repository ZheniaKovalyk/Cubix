import type { CSSProperties } from 'react';
import { Board } from '../types';
import './BoardView.css';

interface BoardViewProps {
  board: Board;
  flashingRows?: number[];
}

const BoardView = ({ board, flashingRows = [] }: BoardViewProps) => {
  return (
    <div className="board-view">
      {board.map((row, y) =>
        row.map((cell, x) => (
          <div
            key={`${y}-${x}`}
            className={`board-cell ${cell ? 'filled' : ''} ${flashingRows.includes(y) ? 'flash' : ''}`}
            style={cell ? ({ '--cell-color': cell } as CSSProperties) : undefined}
          />
        )),
      )}
    </div>
  );
};

export default BoardView;
