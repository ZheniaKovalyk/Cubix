import './PauseOverlay.css';
import PixelButton from './PixelButton';

interface PauseOverlayProps {
  onResume: () => void;
  onMenu: () => void;
}

const PauseOverlay = ({ onResume, onMenu }: PauseOverlayProps) => {
  return (
    <div className="pause-overlay">
      <div className="pause-overlay__panel">
        <h2>Paused</h2>
        <div className="pause-overlay__actions">
          <PixelButton label="Resume" onClick={onResume} />
          <PixelButton label="Menu" onClick={onMenu} />
        </div>
      </div>
    </div>
  );
};

export default PauseOverlay;
