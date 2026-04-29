import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

/**
 * useScannerLoop — cycles scannerIndex 0→8 at scanSpeed ms/step.
 * Clears + restarts the interval whenever scanSpeed changes (post-hit).
 * Cleans up on unmount: no memory leaks.
 */
export function useScannerLoop() {
  const phase = useGameStore((s) => s.phase);
  const scanSpeed = useGameStore((s) => s.scanSpeed);
  const setScannerIndex = useGameStore((s) => s.setScannerIndex);

  const indexRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (phase !== 'PLAYING') {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      indexRef.current = 0;
      return;
    }

    // Clear existing interval before restarting with new speed
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      indexRef.current = (indexRef.current + 1) % 9;
      setScannerIndex(indexRef.current);
    }, scanSpeed);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
    // Re-run when scanSpeed changes (speed-up after each hit)
  }, [phase, scanSpeed, setScannerIndex]);
}
