import React, { useCallback, useRef, useState } from 'react';
import { useGameStore } from '../store/useGameStore';

export const TouchController: React.FC = () => {
  const handleAction = useGameStore((s) => s.handleAction);
  const [rippleKey, setRippleKey] = useState(0);
  const rippleRef = useRef<HTMLSpanElement>(null);

  const onTap = useCallback(() => {
    handleAction();
    setRippleKey((k) => k + 1);
  }, [handleAction]);

  return (
    <div className="touch-controller">
      <button
        id="tap-button"
        className="tap-btn"
        onClick={onTap}
        aria-label="Tap to fire — activate when scanner is on the odd cell"
      >
        TAP
        {/* Ripple effect — re-keyed on each tap to restart animation */}
        <span
          key={rippleKey}
          ref={rippleRef}
          className="tap-btn__ripple"
          aria-hidden="true"
        />
      </button>
    </div>
  );
};
