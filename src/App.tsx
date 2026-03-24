import { useEffect, useMemo, useRef, useState } from 'react';
import GameOverScreen from './components/GameOverScreen';
import GameScreen from './components/GameScreen';
import HandheldConsole from './components/HandheldConsole';
import LeaderboardScreen from './components/LeaderboardScreen';
import MainMenu from './components/MainMenu';
import NameEntryScreen from './components/NameEntryScreen';
import PauseOverlay from './components/PauseOverlay';
import { audioManager } from './game/audio';
import { BASE_DROP_INTERVAL, LINES_PER_LEVEL, MIN_DROP_INTERVAL, SCORE_BY_LINES } from './game/constants';
import { clearFullRows, createEmptyBoard, createPiece, formatDuration, getOverlayBoard, isValidMove, mergePieceIntoBoard, rotateMatrix } from './game/helpers';
import { usePersistentState } from './hooks/usePersistentState';
import { leaderboardService } from './services/firebase';
import { Board, GameOverData, LeaderboardEntry, Piece, Screen, SessionResult } from './types';

const initialPiece = createPiece();
const initialNextPiece = createPiece();

const App = () => {
  const [screen, setScreen] = useState<Screen>('menu');
  const [playerName, setPlayerName] = usePersistentState('cubix-player-name', '');
  const [bestScore, setBestScore] = usePersistentState('cubix-best-score', 0);
  const [musicEnabled, setMusicEnabled] = usePersistentState('cubix-music-enabled', true);
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [board, setBoard] = useState<Board>(createEmptyBoard);
  const [piece, setPiece] = useState<Piece>(initialPiece);
  const [nextPiece, setNextPiece] = useState<Piece>(initialNextPiece);
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [level, setLevel] = useState(1);
  const [paused, setPaused] = useState(false);
  const [gameOverData, setGameOverData] = useState<GameOverData | null>(null);
  const [flashingRows, setFlashingRows] = useState<number[]>([]);
  const [pressedControl, setPressedControl] = useState<string | null>(null);
  const [startTimestamp, setStartTimestamp] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const isEndingRef = useRef(false);

  useEffect(() => {
    if (musicEnabled) {
      audioManager.startMusic();
    } else {
      audioManager.stopMusic();
    }
    audioManager.setMusicEnabled(musicEnabled);
  }, [musicEnabled]);

  useEffect(() => {
    leaderboardService.fetchLeaderboard(10).then(setLeaderboardEntries).catch(() => setLeaderboardEntries([]));
  }, []);

  useEffect(() => {
    if (screen !== 'game' || paused || !startTimestamp) return;
    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - startTimestamp);
    }, 250);
    return () => window.clearInterval(interval);
  }, [screen, paused, startTimestamp]);

  const dropInterval = useMemo(
    () => Math.max(MIN_DROP_INTERVAL, BASE_DROP_INTERVAL - (level - 1) * 65),
    [level],
  );

  const displayBoard = useMemo(() => getOverlayBoard(board, piece), [board, piece]);

  const resetGame = () => {
    isEndingRef.current = false;
    setBoard(createEmptyBoard());
    setPiece(createPiece());
    setNextPiece(createPiece());
    setScore(0);
    setLines(0);
    setLevel(1);
    setPaused(false);
    setFlashingRows([]);
    setElapsedMs(0);
    setGameOverData(null);
    const now = Date.now();
    setStartTimestamp(now);
  };

  const refreshLeaderboard = async () => {
    const entries = await leaderboardService.fetchLeaderboard(10);
    setLeaderboardEntries(entries);
    return entries;
  };

  const finalizeGame = (finalBoard: Board, finalLevel: number, finalScore: number, totalTime: number) => {
    if (isEndingRef.current) return;
    isEndingRef.current = true;

    setBoard(finalBoard);
    setPaused(false);
    audioManager.playGameOver();

    const result: SessionResult = {
      playerName: playerName || 'Player',
      finalScore,
      levelReached: finalLevel,
      survivedTimeMs: totalTime,
      datePlayed: new Date().toISOString(),
    };

    const nextBest = Math.max(bestScore, finalScore);
    setBestScore(nextBest);

    setGameOverData({
      ...result,
      bestScore: nextBest,
      leaderboardPosition: undefined,
    });
    setScreen('game-over');

    void (async () => {
      try {
        await leaderboardService.saveSession(result);
        const updatedEntries = await refreshLeaderboard();
        const leaderboardIndex = updatedEntries.findIndex(
          (entry) =>
            entry.playerName === result.playerName &&
            entry.finalScore === result.finalScore &&
            entry.survivedTimeMs === result.survivedTimeMs,
        );

        setGameOverData((current) => {
          if (!current) return current;
          return {
            ...current,
            leaderboardPosition: leaderboardIndex >= 0 ? leaderboardIndex + 1 : undefined,
          };
        });
      } catch (error) {
        console.error('Failed to save game result or refresh leaderboard:', error);
      }
    })();
  };

  const lockCurrentPiece = () => {
    if (isEndingRef.current) return;
    const merged = mergePieceIntoBoard(board, piece);
    const { board: cleanedBoard, clearedRows } = clearFullRows(merged);
    let nextScore = score;
    let nextLines = lines;
    let nextLevel = level;

    if (clearedRows.length) {
      setFlashingRows(clearedRows);
      audioManager.playLineClear();
      nextScore += (SCORE_BY_LINES[clearedRows.length] ?? 0) * level;
      nextLines += clearedRows.length;
      nextLevel = Math.floor(nextLines / LINES_PER_LEVEL) + 1;
      setTimeout(() => setFlashingRows([]), 180);
    }

    setScore(nextScore);
    setLines(nextLines);
    setLevel(nextLevel);

    const spawnedPiece = {
      ...nextPiece,
      x: Math.floor((10 - nextPiece.shape[0].length) / 2),
      y: 0,
    };

    if (!isValidMove(cleanedBoard, spawnedPiece)) {
      finalizeGame(cleanedBoard, nextLevel, nextScore, elapsedMs);
      return;
    }

    setBoard(cleanedBoard);
    setPiece(spawnedPiece);
    setNextPiece(createPiece());
  };

  const movePiece = (direction: 'left' | 'right' | 'down') => {
    if (screen !== 'game' || paused || isEndingRef.current) return;
    const deltaX = direction === 'left' ? -1 : direction === 'right' ? 1 : 0;
    const deltaY = direction === 'down' ? 1 : 0;

    if (isValidMove(board, piece, deltaX, deltaY)) {
      setPiece((current: Piece) => ({ ...current, x: current.x + deltaX, y: current.y + deltaY }));
      audioManager.playMove();
    } else if (direction === 'down') {
      void lockCurrentPiece();
    }
  };

  const rotatePiece = () => {
    if (screen !== 'game' || paused || isEndingRef.current) return;
    const rotatedShape = rotateMatrix(piece.shape);
    const kickOffsets = [0, -1, 1, -2, 2];

    for (const offset of kickOffsets) {
      if (isValidMove(board, piece, offset, 0, rotatedShape)) {
        setPiece((current: Piece) => ({ ...current, x: current.x + offset, shape: rotatedShape, rotation: (current.rotation + 1) % 4 }));
        audioManager.playRotate();
        return;
      }
    }
  };

  useEffect(() => {
    if (screen !== 'game' || paused || isEndingRef.current) return;
    const loop = window.setInterval(() => movePiece('down'), dropInterval);
    return () => window.clearInterval(loop);
  }, [screen, paused, dropInterval, board, piece]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === 'a'|| key === 'ф') {
        setPressedControl('left');
        movePiece('left');
      }
      if (key === 'd'|| key === 'в') {
        setPressedControl('right');
        movePiece('right');
      }
      if (key === 's'|| key === 'і') {
        setPressedControl('down');
        movePiece('down');
      }
      if (key === 'w'|| key === 'ц') {
        setPressedControl('rotate');
        rotatePiece();
      }
    };

    const onKeyUp = () => setPressedControl(null);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  });

  const openLeaderboard = () => {
    audioManager.playMenuClick();
    setScreen('leaderboard');

    void refreshLeaderboard().catch((error) => {
      console.error('Failed to refresh leaderboard:', error);
      setLeaderboardEntries([]);
    });
  };

  const startFlow = () => {
    audioManager.playMenuClick();
    setScreen('name-entry');
  };

  const beginGame = (name: string) => {
    audioManager.playMenuClick();
    setPlayerName(name);
    resetGame();
    setScreen('game');
  };

  const returnToMenu = () => {
    audioManager.playMenuClick();
    setPaused(false);
    setScreen('menu');
  };

  const togglePause = () => {
    if (screen !== 'game') return;
    audioManager.playMenuClick();
    setPaused((current: boolean) => !current);
  };

  const toggleMusic = () => {
    audioManager.playMenuClick();
    setMusicEnabled((current: boolean) => !current);
  };

  const renderScreen = () => {
    switch (screen) {
      case 'menu':
        return <MainMenu musicEnabled={musicEnabled} onStart={startFlow} onLeaderboard={openLeaderboard} onToggleMusic={toggleMusic} />;
      case 'name-entry':
        return <NameEntryScreen defaultName={playerName} onBack={returnToMenu} onConfirm={beginGame} />;
      case 'leaderboard':
        return <LeaderboardScreen entries={leaderboardEntries} firebaseReady={leaderboardService.isConfigured} onBack={returnToMenu} />;
      case 'game-over':
        return gameOverData ? (
          <GameOverScreen
            result={gameOverData}
            onPlayAgain={() => beginGame(playerName || 'Player')}
            onMenu={returnToMenu}
            onLeaderboard={openLeaderboard}
          />
        ) : null;
      case 'game':
      default:
        return (
          <div className="game-wrapper">
            <GameScreen
              board={displayBoard}
              nextPiece={nextPiece}
              timeMs={elapsedMs}
              score={score}
              bestScore={bestScore}
              level={level}
              flashingRows={flashingRows}
              pressedControl={pressedControl}
              onRotate={rotatePiece}
              onLeft={() => movePiece('left')}
              onRight={() => movePiece('right')}
              onDown={() => movePiece('down')}
            />
            {paused ? <PauseOverlay onResume={togglePause} onMenu={returnToMenu} /> : null}
          </div>
        );
    }
  };

  return (
    <div className="app-shell">
      <div className="starfield" aria-hidden="true">
        {Array.from({ length: 48 }).map((_, index) => (
          <span
            key={index}
            className="star"
            style={{
              left: `${(index * 37) % 100}%`,
              top: `${(index * 19) % 100}%`,
              animationDelay: `${(index % 8) * 0.6}s`,
              animationDuration: `${3 + (index % 5)}s`,
            }}
          />
        ))}
      </div>


      <HandheldConsole
        paused={paused}
        pressedControl={pressedControl}
        onPause={togglePause}
        onRotate={() => {
          setPressedControl('rotate');
          rotatePiece();
          window.setTimeout(() => setPressedControl(null), 100);
        }}
        onLeft={() => {
          setPressedControl('left');
          movePiece('left');
          window.setTimeout(() => setPressedControl(null), 100);
        }}
        onRight={() => {
          setPressedControl('right');
          movePiece('right');
          window.setTimeout(() => setPressedControl(null), 100);
        }}
        onDown={() => {
          setPressedControl('down');
          movePiece('down');
          window.setTimeout(() => setPressedControl(null), 100);
        }}
      >
        {renderScreen()}
      </HandheldConsole>

    </div>
  );
};

export default App;
