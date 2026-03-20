import BoardView from './BoardView';
import SidePanel from './SidePanel';
import { Board, Piece } from '../types';
import './GameScreen.css';

interface GameScreenProps {
  board: Board;
  nextPiece: Piece;
  timeMs: number;
  score: number;
  bestScore: number;
  level: number;
  flashingRows: number[];
  pressedControl?: string | null;
  onRotate: () => void;
  onLeft: () => void;
  onRight: () => void;
  onDown: () => void;
}

const GameScreen = ({
  board,
  nextPiece,
  timeMs,
  score,
  bestScore,
  level,
  flashingRows,
  pressedControl,
  onRotate,
  onLeft,
  onRight,
  onDown,
}: GameScreenProps) => {
  return (
    <div className="game-screen">
      <div className="game-screen__layout">
        <BoardView board={board} flashingRows={flashingRows} />
        <SidePanel timeMs={timeMs} score={score} bestScore={bestScore} level={level} nextPiece={nextPiece} />
      </div>
     
      
    </div>
  );
};

export default GameScreen;
