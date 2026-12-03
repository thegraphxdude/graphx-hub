import type { ReactNode } from 'react';
import { fillVar, type FillColor } from './accent';
import { clampPercent } from './ProgressBar';

type RingProps = {
  /** 0–100; values outside are clamped. */
  percent: number;
  /** Outer diameter in px. */
  size?: number;
  /** Ring thickness in px. */
  thickness?: number;
  color?: FillColor;
  /** Read by screen readers, e.g. "Protein 59% of goal". */
  label: string;
  /** Shown in the middle (number, icon…). Decorative: put the meaning in `label`. */
  children?: ReactNode;
};

/** Progress ring drawn with a conic gradient; the hole is a mask so it works on any background. */
export function Ring({
  percent,
  size = 72,
  thickness = 8,
  color = 'health',
  label,
  children,
}: RingProps) {
  const value = clampPercent(percent);
  const hole = `radial-gradient(farthest-side, transparent calc(100% - ${thickness}px), #000 calc(100% - ${thickness}px + 0.5px))`;

  return (
    <div
      role="img"
      aria-label={label}
      className="relative inline-grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(${fillVar(color)} ${value}%, var(--color-track) 0)`,
          mask: hole,
          WebkitMask: hole,
        }}
      />
      {children && (
        <div aria-hidden="true" className="relative">
          {children}
        </div>
      )}
    </div>
  );
}
