import { fillVar, type FillColor } from './accent';
import { cx } from './cx';

type ProgressBarProps = {
  /** 0–100; values outside are clamped. */
  percent: number;
  color?: FillColor;
  /** Bar height in px (design system: 6–8). */
  height?: 6 | 7 | 8;
  /** Read by screen readers, e.g. "Groceries budget". */
  label: string;
  className?: string;
};

export function clampPercent(percent: number): number {
  if (!Number.isFinite(percent)) return 0;
  return Math.min(100, Math.max(0, percent));
}

export function ProgressBar({
  percent,
  color = 'neutral',
  height = 8,
  label,
  className,
}: ProgressBarProps) {
  const value = clampPercent(percent);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className={cx('w-full overflow-hidden rounded-full bg-track', className)}
      style={{ height }}
    >
      <div
        className="h-full rounded-full transition-[width] duration-300"
        style={{ width: `${value}%`, background: fillVar(color) }}
      />
    </div>
  );
}
