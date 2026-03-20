import DisplayShell from './DisplayShell';
import PixelButton from './PixelButton';

interface MainMenuProps {
  musicEnabled: boolean;
  onStart: () => void;
  onLeaderboard: () => void;
  onToggleMusic: () => void;
}

const MainMenu = ({ musicEnabled, onStart, onLeaderboard, onToggleMusic }: MainMenuProps) => {
  return (
    <DisplayShell title="MAIN MENU">
      <div className="menu-screen">
        <div className="menu-logo">
          <h1>Cubix</h1>
          <p>Retro block challenge</p>
        </div>

        <div className="menu-actions">
          <PixelButton label="Start Game" onClick={onStart} />
          <PixelButton label="Leaderboard" onClick={onLeaderboard} />
          <PixelButton label={musicEnabled ? 'Music On' : 'Music Off'} onClick={onToggleMusic} active={musicEnabled} />
        </div>
      </div>
    </DisplayShell>
  );
};

export default MainMenu;
