import React from 'react';
import { useGameStore } from '../store/useGameStore';

export const StartScreen: React.FC = () => {
  const selectMode = useGameStore((s) => s.selectMode);

  return (
    <div className="start-screen">
      <p className="start-screen__eyebrow">Elata Bio-Game · Reaction Protocol</p>

      <div className="start-screen__title-wrap">
        <h1 className="start-screen__title">Optical Oddity</h1>
        <span className="start-screen__title-glitch" aria-hidden="true">Optical Oddity</span>
        <span className="start-screen__title-glitch-2" aria-hidden="true">Optical Oddity</span>
      </div>

      <p className="start-screen__subtitle">
        Find the cell that&apos;s different. Fire when the scanner locks on.
        React with a tap — or with your blink.
      </p>

      <div className="start-screen__buttons">
        <button
          id="btn-guest-mode"
          className="btn-mode btn-mode--touch"
          onClick={() => selectMode('TOUCH')}
        >
          <span className="btn-mode__label">Guest Mode (Touch / Click)</span>
          <span className="btn-mode__icon">👆</span>
          <span className="btn-mode__shimmer" aria-hidden="true" />
        </button>

        <button
          id="btn-bio-mode"
          className="btn-mode btn-mode--camera"
          onClick={() => selectMode('CAMERA')}
        >
          <span className="btn-mode__label">Bio-Sniper Mode (Camera)</span>
          <span className="btn-mode__icon">👁️</span>
          <span className="btn-mode__shimmer" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
