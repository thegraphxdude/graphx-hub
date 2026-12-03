import { forwardRef, useId, type ComponentPropsWithoutRef } from 'react';
import { cx } from './cx';

type NumberInputProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'inputMode' | 'value' | 'onChange'
> & {
  label: string;
  /** Hide the label visually (still read by screen readers), e.g. inside a set row. */
  hideLabel?: boolean;
  /** Kept as a string so partial input like "12." stays as typed. Parse on save. */
  value: string;
  onChange: (value: string) => void;
  /** decimal = weights, money; numeric = reps, whole numbers. */
  mode?: 'decimal' | 'numeric';
  /** Shown inside the field on the right, e.g. "lb", "kcal", "$". */
  unit?: string;
};

/** Text input that opens the number keypad on the phone (type="text" avoids the number-input quirks). */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { label, hideLabel = false, value, onChange, mode = 'decimal', unit, className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const allowed = mode === 'decimal' ? /^\d*[.,]?\d*$/ : /^\d*$/;

  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className={cx('block text-[13px] font-medium text-secondary', hideLabel && 'sr-only')}
      >
        {label}
      </label>
      <div className={cx('relative', !hideLabel && 'mt-1.5')}>
        <input
          ref={ref}
          id={inputId}
          type="text"
          inputMode={mode}
          autoComplete="off"
          value={value}
          onChange={(e) => {
            const next = e.target.value.trim();
            if (allowed.test(next)) onChange(next.replace(',', '.'));
          }}
          className={cx(
            'h-12 w-full rounded-[14px] border border-card-border bg-raised px-4 text-[16px] text-text tabular-nums outline-none placeholder:text-faint focus:border-muted',
            unit && 'pr-14',
          )}
          {...rest}
        />
        {unit && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-[14px] text-muted"
          >
            {unit}
          </span>
        )}
      </div>
    </div>
  );
});
