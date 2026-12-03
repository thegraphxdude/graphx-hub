import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { accentClasses, type Accent } from './accent';
import { cx } from './cx';

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  body?: ReactNode;
  /** Usually a Button, e.g. "+ New routine". */
  action?: ReactNode;
  accent?: Accent;
};

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
  accent = 'neutral',
}: EmptyStateProps) {
  const a = accentClasses[accent];
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-card-border px-6 py-8 text-center">
      <div className={cx('grid size-12 place-items-center rounded-full', a.tint)}>
        <Icon aria-hidden="true" className={a.text} size={22} strokeWidth={2} />
      </div>
      <p className="mt-3 text-[16px] font-semibold">{title}</p>
      {body && <p className="mt-1 text-[14px] text-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
