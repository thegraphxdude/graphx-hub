import type { LucideIcon } from 'lucide-react';
import { EmptyState, type Accent } from '../ui';

type PlaceholderProps = {
  icon: LucideIcon;
  accent: Accent;
  title: string;
  /** e.g. "step 2.2" or "Phase 6". */
  comingIn: string;
};

/** Stand-in for a screen that a later build step fills in. */
export function Placeholder({ icon, accent, title, comingIn }: PlaceholderProps) {
  return <EmptyState icon={icon} accent={accent} title={title} body={`Coming in ${comingIn}`} />;
}
