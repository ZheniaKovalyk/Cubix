import { PropsWithChildren, useEffect, useState } from 'react';
import './HandheldConsole.css';

interface HandheldConsoleProps extends PropsWithChildren {
  paused?: boolean;
  pressedControl?: string | null;
  onPause: () => void;
  onRotate: () => void;
  onLeft: () => void;
  onRight: () => void;
  onDown: () => void;
}

const BASE_WIDTH = 860;
const BASE_HEIGHT = 980;

const HandheldConsole = ({
  children,
  paused = false,
  pressedControl,
  onPause,
  onRotate,
  onLeft,
  onRight,
  onDown,
}: HandheldConsoleProps) => {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth - 12;
      const vh = window.innerHeight - 12;

      const scaleX = vw / BASE_WIDTH;
      const scaleY = vh / BASE_HEIGHT;
      const nextScale = Math.min(scaleX, scaleY, 1);

      setScale(nextScale);
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  return (
    <div className="handheld-shell">
      <div
        className="handheld-console-scale"
        style={{ transform: `scale(${scale})` }}
      >
        <div className="handheld-console">
          <div className="console-top-strip" />
          <div className="console-screen-bezel">
            <div className="console-branding">
              <span>CUBIX-01</span>
              <span>RETRO MATRIX SYSTEM</span>
            </div>
            <div className="console-screen">{children}</div>
          </div>

          <div className="console-controls">
            <div className="console-controls__left">
              <div className="dpad">
                <button
                  type="button"
                  className={`dpad__button up ${pressedControl === 'rotate' ? 'pressed' : ''}`}
                  onMouseDown={onRotate}
                  onTouchStart={onRotate}
                  aria-label="Rotate"
                >
                  W
                </button>
                <button
                  type="button"
                  className={`dpad__button left ${pressedControl === 'left' ? 'pressed' : ''}`}
                  onMouseDown={onLeft}
                  onTouchStart={onLeft}
                  aria-label="Move Left"
                >
                  A
                </button>
                <button
                  type="button"
                  className={`dpad__button right ${pressedControl === 'right' ? 'pressed' : ''}`}
                  onMouseDown={onRight}
                  onTouchStart={onRight}
                  aria-label="Move Right"
                >
                  D
                </button>
                <button
                  type="button"
                  className={`dpad__button down ${pressedControl === 'down' ? 'pressed' : ''}`}
                  onMouseDown={onDown}
                  onTouchStart={onDown}
                  aria-label="Soft Drop"
                >
                  S
                </button>
              </div>
            </div>

            <div className="console-controls__center">
              <button
                type="button"
                className={`console-pill-button ${paused ? 'pressed' : ''}`}
                onClick={onPause}
              >
                Pause
              </button>
            </div>

            <div className="console-controls__right">
              <button
                type="button"
                className={`action-button ${pressedControl === 'rotate' ? 'pressed' : ''}`}
                onMouseDown={onRotate}
                onTouchStart={onRotate}
              >
                W
              </button>
              <button
                type="button"
                className={`action-button ${pressedControl === 'down' ? 'pressed' : ''}`}
                onMouseDown={onDown}
                onTouchStart={onDown}
              >
                S
              </button>
            </div>
          </div>

          <div className="speaker-grill">
            {Array.from({ length: 9 }).map((_, index) => (
              <span key={index} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HandheldConsole;