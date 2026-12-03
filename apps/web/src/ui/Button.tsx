import type { ComponentPropsWithoutRef } from 'react';
import { accentClasses, type Accent } from './accent';
import { cx } from './cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

type ButtonStyle = {
  variant?: ButtonVariant;
  accent?: Accent;
  size?: 'md' | 'lg';
  fullWidth?: boolean;
};

type ButtonProps = ComponentPropsWithoutRef<'button'> & ButtonStyle;

/**
 * Classes for a button look. Exported so links (react-router `<Link>`) can look like buttons.
 * primary = filled with the accent; secondary = card with border; ghost = text only.
 */
export function buttonClasses({
  variant = 'primary',
  accent = 'neutral',
  size = 'md',
  fullWidth = false,
}: ButtonStyle = {}): string {
  const a = accentClasses[accent];
  return cx(
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-opacity select-none',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text',
    'disabled:pointer-events-none disabled:opacity-50 active:opacity-80',
    size === 'lg' ? 'h-[52px] px-6 text-[16px]' : 'h-11 px-5 text-[15px]',
    fullWidth && 'w-full',
    variant === 'primary' && a.solid,
    variant === 'secondary' && cx('border border-card-border bg-card', a.light),
    variant === 'ghost' && cx('bg-transparent', a.light),
  );
}

export function Button({
  variant,
  accent,
  size,
  fullWidth,
  type = 'button',
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(buttonClasses({ variant, accent, size, fullWidth }), className)}
      {...rest}
    />
  );
}
