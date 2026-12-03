import type { ComponentPropsWithoutRef } from 'react';
import { accentClasses, type Accent } from './accent';
import { cx } from './cx';

type ChipProps = ComponentPropsWithoutRef<'button'> & {
  /** Only for toggle chips (filters): filled with the accent when true. Leave out for action chips. */
  selected?: boolean;
  accent?: Accent;
};

/** Pill button, e.g. the Quick add "One-tap repeats". */
export function Chip({
  selected,
  accent = 'neutral',
  type = 'button',
  className,
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cx(
        'inline-flex min-h-11 items-center rounded-full border px-4 text-[15px] font-medium transition-colors disabled:opacity-50',
        selected
          ? cx(accentClasses[accent].solid, 'border-transparent')
          : 'border-card-border bg-card text-text active:bg-raised',
        className,
      )}
      {...rest}
    />
  );
}
