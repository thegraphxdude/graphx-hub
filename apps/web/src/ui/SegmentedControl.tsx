import { accentClasses, type Accent } from './accent';
import { cx } from './cx';

export type SegmentOption<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: ReadonlyArray<SegmentOption<T>>;
  value: T;
  onChange: (value: T) => void;
  accent?: Accent;
  /** Names the group for screen readers, e.g. "Health sections". */
  label: string;
};

/** Pill switcher under the section header; the active option fills with the accent color. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accent = 'neutral',
  label,
}: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex rounded-card-sm bg-card p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cx(
              'h-11 min-w-0 flex-1 truncate rounded-[12px] px-2 text-[15px] font-medium transition-colors',
              'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-text',
              active ? cx(accentClasses[accent].solid, 'font-semibold') : 'text-secondary',
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
