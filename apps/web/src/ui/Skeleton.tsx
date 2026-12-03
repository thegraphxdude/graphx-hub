import { cx } from './cx';

type SkeletonProps = {
  /** Size/shape via classes, e.g. "h-4 w-32 rounded-full". */
  className?: string;
};

/** Pulsing placeholder block. Wrap a group in an element with aria-busy and a hidden "Loading…" label. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div aria-hidden="true" className={cx('animate-pulse rounded-card-sm bg-raised', className)} />
  );
}

/** Screen-reader-only loading label + skeleton lines for a list. */
export function SkeletonList({ rows = 3, label = 'Loading…' }: { rows?: number; label?: string }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-card" />
      ))}
    </div>
  );
}
