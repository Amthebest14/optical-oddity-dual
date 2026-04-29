import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

const MAX_STRIKES = 3;

export const HUD: React.FC = () => {
  const score = useGameStore((s) => s.score);
  const strikes = useGameStore((s) => s.strikes);
  const inputMode = useGameStore((s) => s.inputMode);
  const scanSpeed = useGameStore((s) => s.scanSpeed);

  const prevScore = useRef(score);
  const scoreRef = useRef<HTMLSpanElement>(null);

  // Trigger bump animation on score change
  useEffect(() => {
    if (score > prevScore.current && scoreRef.current) {
      scoreRef.current.classList.remove('bump');
      // Force reflow to restart animation
      void scoreRef.current.offsetWidth;
      scoreRef.current.classList.add('bump');
    }
    prevScore.current = score;
  }, [score]);

  // Speed bar: 100ms = 100%, 500ms = 0% progress (higher progress = faster)
  const speedPct = Math.round(((500 - scanSpeed) / (500 - 100)) * 100);

  return (
    <header className="hud" role="banner">
      {/* Score */}
      <div className="hud__segment">
        <span className="hud__label">Score</span>
        <span ref={scoreRef} className="hud__value hud__value--score" id="hud-score">
          {score.toString().padStart(3, '0')}
        </span>
      </div>

      <div className="hud__divider" />

      {/* Strikes */}
      <div className="hud__segment">
        <span className="hud__label">Strikes</span>
        <div className="hud__strikes" id="hud-strikes">
          {Array.from({ length: MAX_STRIKES }).map((_, i) => (
            <span
              key={i}
              className={`hud__heart ${i < strikes ? 'hud__heart--lost' : ''}`}
              aria-label={i < strikes ? 'Strike used' : 'Strike remaining'}
            >
              ❤️
            </span>
          ))}
        </div>
      </div>

      <div className="hud__divider" />

      {/* Speed */}
      <div className="hud__segment">
        <span className="hud__label">Speed</span>
        <div className="speed-bar">
          <div
            className="speed-bar__fill"
            style={{ width: `${speedPct}%` }}
            id="hud-speed-bar"
          />
        </div>
      </div>

      <div className="hud__divider" />

      {/* Mode */}
      <div className="hud__segment">
        <span className="hud__label">Mode</span>
        <span
          id="hud-mode"
          className={`hud__mode ${inputMode === 'CAMERA' ? 'hud__mode--camera' : 'hud__mode--touch'}`}
        >
          {inputMode === 'CAMERA' ? '👁 BIO' : '👆 TOUCH'}
        </span>
      </div>
    </header>
  );
};
