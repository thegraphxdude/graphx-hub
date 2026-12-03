import { cleanup, render, screen } from '@testing-library/react';
import { Dumbbell } from 'lucide-react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  Card,
  Chip,
  EmptyState,
  ProgressBar,
  Ring,
  SectionHeader,
  SkeletonList,
  clampPercent,
} from '.';

afterEach(cleanup);

describe('clampPercent', () => {
  it('keeps values in 0–100 and treats NaN as 0', () => {
    expect(clampPercent(-5)).toBe(0);
    expect(clampPercent(42)).toBe(42);
    expect(clampPercent(140)).toBe(100);
    expect(clampPercent(Number.NaN)).toBe(0);
  });
});

describe('Ring', () => {
  it('is an image with a label and clamps the gradient', () => {
    render(
      <Ring percent={150} label="Protein 150%">
        <span>150%</span>
      </Ring>,
    );
    const ring = screen.getByRole('img', { name: 'Protein 150%' });
    const fill = ring.firstElementChild as HTMLElement;
    expect(fill.style.background).toContain('100%');
    expect(ring.style.width).toBe('72px');
  });
});

describe('ProgressBar', () => {
  it('exposes a clamped value to screen readers', () => {
    render(<ProgressBar percent={112} label="Groceries" />);
    const bar = screen.getByRole('progressbar', { name: 'Groceries' });
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
  });
});

describe('Chip', () => {
  it('only toggle chips report aria-pressed', () => {
    render(
      <>
        <Chip>Gas · $60</Chip>
        <Chip selected accent="money">
          Groceries
        </Chip>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Gas · $60' }).hasAttribute('aria-pressed')).toBe(
      false,
    );
    const toggle = screen.getByRole('button', { name: 'Groceries' });
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.className).toContain('bg-money');
  });
});

describe('layout pieces', () => {
  it('renders header, card, empty state and skeleton list', () => {
    render(
      <Card highlight="studio">
        <SectionHeader
          status="Cut · week 9"
          title="Health"
          action={<button type="button">Add</button>}
        />
        <EmptyState icon={Dumbbell} title="No routines yet" body="Create one." />
        <SkeletonList rows={2} label="Loading routines" />
      </Card>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Health' })).toBeTruthy();
    expect(screen.getByText('Cut · week 9')).toBeTruthy();
    expect(screen.getByText('No routines yet')).toBeTruthy();
    expect(screen.getByText('Loading routines')).toBeTruthy();
  });
});
