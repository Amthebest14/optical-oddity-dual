import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

export const FlashOverlay: React.FC = () => {
  const flashColor = useGameStore((s) => s.flashColor);
  const clearFlash = useGameStore((s) => s.clearFlash);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!flashColor) return;

    // Auto-clear after animation completes
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      clearFlash();
    }, 500);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [flashColor, clearFlash]);

  if (!flashColor) return null;

  return (
    <div
      id="flash-overlay"
      className={`flash-overlay flash-overlay--${flashColor}`}
      aria-hidden="true"
    />
  );
};
