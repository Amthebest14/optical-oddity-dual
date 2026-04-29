import React, { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import type { SessionResult } from '../store/useGameStore';

export const GameOverScreen: React.FC = () => {
  const score      = useGameStore((s) => s.score);
  const strikes    = useGameStore((s) => s.strikes);
  const inputMode  = useGameStore((s) => s.inputMode);
  const sessionLog = useGameStore((s) => s.sessionLog);
  const sessionStartTime = useGameStore((s) => s.sessionStartTime);
  const restartGame = useGameStore((s) => s.restartGame);

  // Log SessionResult to console on mount (spec requirement)
  useEffect(() => {
    const endTime = Date.now();
    const result: SessionResult = {
      gameId: `oo-${sessionStartTime}`,
      finalScore: score,
      finalStrikes: strikes,
      inputMode,
      events: sessionLog,
      sessionStartTime,
      sessionEndTime: endTime,
      sessionDurationMs: endTime - sessionStartTime,
    };
    console.log('%c=== OPTICAL ODDITY · SessionResult ===', 'color:#00f5ff;font-weight:bold;font-size:14px');
    console.log(JSON.stringify(result, null, 2));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const modeLabel = inputMode === 'CAMERA' ? '👁 Bio-Sniper Mode' : '👆 Guest Mode';

  return (
    <div className="gameover-screen" role="main">
      <p className="gameover-screen__label">Session Complete</p>

      <h1 className="gameover-screen__title">Game Over</h1>

      <div className="gameover-screen__stats">
        <div className="stat-card">
          <span className="stat-card__value" id="final-score">{score}</span>
          <span className="stat-card__label">Final Score</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__value" id="final-events">{sessionLog.length}</span>
          <span className="stat-card__label">Total Actions</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__value" id="final-accuracy">
            {sessionLog.length > 0
              ? `${Math.round((score / sessionLog.length) * 100)}%`
              : '—'}
          </span>
          <span className="stat-card__label">Accuracy</span>
        </div>
      </div>

      <p className="gameover-screen__mode-badge">{modeLabel}</p>

      <div className="gameover-screen__cta">
        <button
          id="btn-play-again"
          className="btn-play-again"
          onClick={restartGame}
        >
          Play Again
        </button>
        <p className="gameover-screen__console-hint">
          SessionResult JSON logged to console ↗
        </p>
      </div>
    </div>
  );
};
