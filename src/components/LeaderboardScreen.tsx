import DisplayShell from './DisplayShell';
import PixelButton from './PixelButton';
import { LeaderboardEntry } from '../types';
import { formatDuration } from '../game/helpers';

interface LeaderboardScreenProps {
  entries: LeaderboardEntry[];
  firebaseReady: boolean;
  onBack: () => void;
}

const LeaderboardScreen = ({ entries, firebaseReady, onBack }: LeaderboardScreenProps) => {
  return (
    <DisplayShell title="LEADERBOARD">
      <div className="leaderboard-screen">
        <div className="leaderboard-screen__status">
          {firebaseReady ? 'Firestore connected' : 'Local fallback active — add .env values for Firebase'}
        </div>
        <div className="leaderboard-table">
          <div className="leaderboard-table__header">
            <span>#</span>
            <span>NAME</span>
            <span>SCORE</span>
            <span>LV</span>
            <span>TIME</span>
          </div>
          {entries.length ? entries.map((entry, index) => (
            <div className="leaderboard-table__row" key={entry.id ?? `${entry.playerName}-${entry.datePlayed}-${index}`}>
              <span>{index + 1}</span>
              <span>{entry.playerName}</span>
              <span>{entry.finalScore}</span>
              <span>{entry.levelReached}</span>
              <span>{formatDuration(entry.survivedTimeMs)}</span>
            </div>
          )) : <p className="leaderboard-table__empty">No scores yet. Be the first to drop blocks.</p>}
        </div>
        <PixelButton label="Back" onClick={onBack} />
      </div>
    </DisplayShell>
  );
};

export default LeaderboardScreen;
