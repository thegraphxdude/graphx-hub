/** Section color a component is drawn in. `neutral` is white (used by Today). */
export type Accent = 'health' | 'money' | 'studio' | 'neutral';

/** Colors that can fill a ring or bar: a section accent or a data color from the theme. */
export type FillColor =
  Accent | 'protein' | 'carbs' | 'fat' | 'warning' | 'needs' | 'wants' | 'save';

/** CSS color for inline styles (conic gradients, bar widths). */
export function fillVar(color: FillColor): string {
  return color === 'neutral' ? 'var(--color-text)' : `var(--color-${color})`;
}

/**
 * Tailwind classes per accent. Written out in full so Tailwind can find them
 * (it can't see class names built at runtime).
 */
export const accentClasses: Record<
  Accent,
  { solid: string; text: string; light: string; tint: string; border: string }
> = {
  health: {
    solid: 'bg-health text-health-on',
    text: 'text-health',
    light: 'text-health-light',
    tint: 'bg-health-tint',
    border: 'border-health',
  },
  money: {
    solid: 'bg-money text-money-on',
    text: 'text-money',
    light: 'text-money-light',
    tint: 'bg-money-tint',
    border: 'border-money',
  },
  studio: {
    solid: 'bg-studio text-studio-on',
    text: 'text-studio',
    light: 'text-studio-light',
    tint: 'bg-studio-tint',
    border: 'border-studio',
  },
  neutral: {
    solid: 'bg-text text-bg',
    text: 'text-text',
    light: 'text-secondary',
    tint: 'bg-raised',
    border: 'border-text',
  },
};
