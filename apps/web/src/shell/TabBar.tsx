import { Dumbbell, House, Video, Wallet, type LucideIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { accentClasses, cx, type Accent } from '../ui';
import { useNavMemory } from './NavMemory';
import { SECTIONS, type SectionId } from './sections';

type Tab = { id: 'today' | SectionId; label: string; icon: LucideIcon; accent: Accent };

const TABS: readonly Tab[] = [
  { id: 'today', label: 'Today', icon: House, accent: 'neutral' },
  { id: 'health', label: 'Health', icon: Dumbbell, accent: 'health' },
  { id: 'money', label: 'Money', icon: Wallet, accent: 'money' },
  { id: 'studio', label: 'Studio', icon: Video, accent: 'studio' },
];

/** Bottom tab bar (80 px + the Android gesture area). The active tab takes its section color. */
export function TabBar() {
  const { pathname } = useLocation();
  const { lastSegment } = useNavMemory();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-card-border bg-bg pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid h-20 max-w-[390px] grid-cols-4">
        {TABS.map((tab) => {
          const active = pathname === `/${tab.id}` || pathname.startsWith(`/${tab.id}/`);
          const to =
            tab.id === 'today'
              ? '/today'
              : `/${tab.id}/${lastSegment[tab.id] ?? SECTIONS[tab.id].segments[0]!.value}`;
          const Icon = tab.icon;
          return (
            <li key={tab.id}>
              <Link
                to={to}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'flex h-full flex-col items-center justify-center gap-1 text-[12px]',
                  'focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-text',
                  active
                    ? cx(accentClasses[tab.accent].text, 'font-semibold')
                    : 'text-muted font-medium',
                )}
              >
                <Icon aria-hidden="true" size={24} strokeWidth={2} />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
