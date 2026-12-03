import type { ComponentPropsWithoutRef } from 'react';
import { accentClasses, type Accent } from './accent';
import { cx } from './cx';

type CardProps = ComponentPropsWithoutRef<'div'> & {
  /** Small cards (e.g. the macro tiles) use a 16 px radius. */
  size?: 'default' | 'small';
  /** Highlight border in a section color (e.g. "Today" routine card). */
  highlight?: Accent;
};

export function Card({ size = 'default', highlight, className, ...rest }: CardProps) {
  return (
    <div
      className={cx(
        'border bg-card',
        size === 'small' ? 'rounded-card-sm p-4' : 'rounded-card p-5',
        highlight ? accentClasses[highlight].border : 'border-card-border',
        className,
      )}
      {...rest}
    />
  );
}
