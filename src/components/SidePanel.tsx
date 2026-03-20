import type { CSSProperties } from 'react';
import { Piece } from '../types';
import { formatDuration } from '../game/helpers';
import './SidePanel.css';

interface SidePanelProps {
  timeMs: number;
  score: number;
  bestScore: number;
  level: number;
  nextPiece: Piece;
}

const SidePanel = ({ timeMs, score, bestScore, level, nextPiece }: SidePanelProps) => {
  return (
    <aside className="side-panel">
      <div className="side-panel__stats">
        <div><span>TIME</span><strong>{formatDuration(timeMs)}</strong></div>
        <div><span>SCORE</span><strong>{score}</strong></div>
        <div><span>RECORD</span><strong>{bestScore}</strong></div>
        <div><span>LEVEL</span><strong>{level}</strong></div>
      </div>
      <div className="next-piece">
        <span>NEXT</span>
        <div className="next-piece__grid" style={{ gridTemplateColumns: `repeat(${nextPiece.shape[0].length}, 18px)` }}>
          {nextPiece.shape.flatMap((row, y) =>
            row.map((value, x) => (
              <div
                key={`${y}-${x}`}
                className={`next-piece__cell ${value ? 'filled' : ''}`}
                style={value ? ({ '--cell-color': nextPiece.color } as CSSProperties) : undefined}
              />
            )),
          )}
        </div>
      </div>
    </aside>
  );
};

export default SidePanel;
