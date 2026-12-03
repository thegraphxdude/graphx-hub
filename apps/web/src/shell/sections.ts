import {
  Bookmark,
  Clapperboard,
  CreditCard,
  Dumbbell,
  Lightbulb,
  ScanBarcode,
  Search,
  type LucideIcon,
} from 'lucide-react';
import type { Accent } from '../ui';

export type SectionId = 'health' | 'money' | 'studio';

export type Segment = {
  value: string;
  label: string;
  /** Build-plan step that fills this screen; shown on the placeholder. */
  comingIn: string;
};

export type Section = {
  id: SectionId;
  title: string;
  accent: Accent;
  segments: readonly Segment[];
};

/** Sections and their segmented-control options, in tab order. */
export const SECTIONS: Record<SectionId, Section> = {
  health: {
    id: 'health',
    title: 'Health',
    accent: 'health',
    segments: [
      { value: 'workout', label: 'Workout', comingIn: 'step 2.2' },
      { value: 'food', label: 'Food', comingIn: 'step 2.6' },
      { value: 'progress', label: 'Progress', comingIn: 'step 2.9' },
      { value: 'crew', label: 'Crew', comingIn: 'Phase 6' },
    ],
  },
  money: {
    id: 'money',
    title: 'Money',
    accent: 'money',
    segments: [
      { value: 'overview', label: 'Overview', comingIn: 'step 3.2' },
      { value: 'spending', label: 'Spending', comingIn: 'step 3.5' },
      { value: 'bills', label: 'Bills', comingIn: 'step 3.6' },
      { value: 'plan', label: 'Plan', comingIn: 'step 3.7' },
    ],
  },
  studio: {
    id: 'studio',
    title: 'Studio',
    accent: 'studio',
    segments: [
      { value: 'projects', label: 'Projects', comingIn: 'step 4.1' },
      { value: 'ideas', label: 'Ideas', comingIn: 'step 4.2' },
      { value: 'gear', label: 'Gear', comingIn: 'step 4.6' },
    ],
  },
};

export function isSectionId(value: string): value is SectionId {
  return value in SECTIONS;
}

export type QuickActionId = 'scan' | 'food' | 'saved' | 'exercise' | 'expense' | 'idea';

export type QuickAction = {
  id: QuickActionId;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  accent: Accent;
  comingIn: string;
};

/** Quick add tiles, in sheet order (4 Health tiles, then Money, then Studio). */
export const QUICK_ACTIONS: readonly QuickAction[] = [
  {
    id: 'scan',
    title: 'Scan barcode',
    subtitle: 'Packaged food',
    icon: ScanBarcode,
    accent: 'health',
    comingIn: 'step 2.7',
  },
  {
    id: 'food',
    title: 'Food database',
    subtitle: 'Search & log',
    icon: Search,
    accent: 'health',
    comingIn: 'step 2.7',
  },
  {
    id: 'saved',
    title: 'Saved foods',
    subtitle: 'Meals you repeat',
    icon: Bookmark,
    accent: 'health',
    comingIn: 'step 2.7',
  },
  {
    id: 'exercise',
    title: 'Log exercise',
    subtitle: 'Start a workout',
    icon: Dumbbell,
    accent: 'health',
    comingIn: 'step 2.3',
  },
  {
    id: 'expense',
    title: 'Add expense',
    subtitle: 'Amount + category',
    icon: CreditCard,
    accent: 'money',
    comingIn: 'step 3.3',
  },
  {
    id: 'idea',
    title: 'New idea',
    subtitle: 'Text or voice note',
    icon: Lightbulb,
    accent: 'studio',
    comingIn: 'step 4.2',
  },
];

export function findQuickAction(id: string | undefined): QuickAction | undefined {
  return QUICK_ACTIONS.find((a) => a.id === id);
}

/** Icon shown on section placeholders. */
export const SECTION_ICONS: Record<SectionId, LucideIcon> = {
  health: Dumbbell,
  money: CreditCard,
  studio: Clapperboard,
};
