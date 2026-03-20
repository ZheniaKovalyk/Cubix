import DisplayShell from './DisplayShell';
import PixelButton from './PixelButton';
import { GameOverData } from '../types';
import { formatDuration } from '../game/helpers';

interface GameOverScreenProps {
  result: GameOverData;
  onPlayAgain: () => void;
  onMenu: () => void;
  onLeaderboard: () => void;
}

const GameOverScreen = ({ result, onPlayAgain, onMenu, onLeaderboard }: GameOverScreenProps) => {
  return (
    <DisplayShell title="GAME OVER">
      <div className="game-over-screen">
        <div className="game-over-screen__stats">
          <div><span>Player</span><strong>{result.playerName}</strong></div>
          <div><span>Final Score</span><strong>{result.finalScore}</strong></div>
          <div><span>Best Score</span><strong>{result.bestScore}</strong></div>
          <div><span>Level</span><strong>{result.levelReached}</strong></div>
          <div><span>Time</span><strong>{formatDuration(result.survivedTimeMs)}</strong></div>
          <div><span>Rank</span><strong>{result.leaderboardPosition ? `#${result.leaderboardPosition}` : '—'}</strong></div>
        </div>
        <div className="game-over-screen__actions">
          <PixelButton label="Play Again" onClick={onPlayAgain} />
          <PixelButton label="Back to Menu" onClick={onMenu} />
          <PixelButton label="View Leaderboard" onClick={onLeaderboard} />
        </div>
      </div>
    </DisplayShell>
  );
};

export default GameOverScreen;
