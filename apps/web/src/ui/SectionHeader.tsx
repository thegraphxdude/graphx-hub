import type { ReactNode } from 'react';

type SectionHeaderProps = {
  /** Small grey line above the title, e.g. "Cut · week 9 · 198.4 lb". */
  status?: ReactNode;
  title: string;
  /** Optional button right of the title, e.g. "+ Add friend". */
  action?: ReactNode;
};

export function SectionHeader({ status, title, action }: SectionHeaderProps) {
  return (
    <header className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        {status && <p className="truncate text-[13px] text-muted">{status}</p>}
        <h1 className="text-[26px] leading-tight font-bold">{title}</h1>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
