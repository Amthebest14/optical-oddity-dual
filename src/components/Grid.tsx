import React, { useRef, useEffect } from 'react';
import { useGameStore, PALETTE } from '../store/useGameStore';

export const Grid: React.FC = () => {
  const gridItems = useGameStore((s) => s.gridItems);
  const oddIndex = useGameStore((s) => s.oddIndex);
  const scannerIndex = useGameStore((s) => s.scannerIndex);
  const flashColor = useGameStore((s) => s.flashColor);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const prevFlash = useRef<string | null>(null);

  // Trigger pop animation on green flash (hit)
  useEffect(() => {
    if (flashColor === 'green' && prevFlash.current !== 'green' && wrapperRef.current) {
      wrapperRef.current.classList.remove('pop');
      void wrapperRef.current.offsetWidth; // reflow
      wrapperRef.current.classList.add('pop');
    }
    prevFlash.current = flashColor;
  }, [flashColor]);

  return (
    <div className="game-area">
      <div className="grid-wrapper" ref={wrapperRef}>
        <div className="grid" role="grid" aria-label="Optical Oddity game grid">
          {gridItems.map((item, idx) => {
            const isOdd = idx === oddIndex;
            const isScanner = idx === scannerIndex;
            const color = PALETTE[item.colorIndex];

            return (
              <div
                key={item.id}
                id={`grid-cell-${idx}`}
                role="gridcell"
                aria-label={`Cell ${idx + 1}${isOdd ? ' (odd)' : ''}${isScanner ? ' (scanner active)' : ''}`}
                className={[
                  'grid-cell',
                  isOdd ? 'grid-cell--odd' : 'grid-cell--base',
                  isScanner ? 'grid-cell--scanner' : '',
                ].join(' ')}
                style={{
                  borderColor: isScanner ? 'var(--accent)' : color,
                  '--cell-color': color,
                  background: isScanner
                    ? `rgba(0,245,255,0.06)`
                    : `${color}10`,
                } as React.CSSProperties}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
