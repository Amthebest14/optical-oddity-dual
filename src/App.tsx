import React from 'react';
import { useGameStore } from './store/useGameStore';
import { useScannerLoop } from './hooks/useScannerLoop';
import { StartScreen } from './components/StartScreen';
import { HUD } from './components/HUD';
import { Grid } from './components/Grid';
import { BiometricController } from './components/BiometricController';
import { TouchController } from './components/TouchController';
import { FlashOverlay } from './components/FlashOverlay';
import { GameOverScreen } from './components/GameOverScreen';

const App: React.FC = () => {
  const phase     = useGameStore((s) => s.phase);
  const inputMode = useGameStore((s) => s.inputMode);

  // Scanner loop runs only during PLAYING phase
  useScannerLoop();

  return (
    <div className="app">
      {/* ── Start Screen ──────────────────────────────────────────────── */}
      {phase === 'START' && <StartScreen />}

      {/* ── Playing ───────────────────────────────────────────────────── */}
      {phase === 'PLAYING' && (
        <>
          <HUD />
          <Grid />

          {/* Input controller — mutually exclusive, no camera boot on TOUCH */}
          {inputMode === 'CAMERA' ? (
            <BiometricController />
          ) : (
            <TouchController />
          )}
        </>
      )}

      {/* ── Game Over ─────────────────────────────────────────────────── */}
      {phase === 'GAME_OVER' && <GameOverScreen />}

      {/* ── Flash overlay — always mounted during play ─────────────────── */}
      {(phase === 'PLAYING' || phase === 'GAME_OVER') && <FlashOverlay />}
    </div>
  );
};

export default App;
