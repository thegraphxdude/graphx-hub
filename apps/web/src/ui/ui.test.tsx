import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Dumbbell } from 'lucide-react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BottomSheet,
  Button,
  Card,
  Chip,
  EmptyState,
  NumberInput,
  ProgressBar,
  Ring,
  SectionHeader,
  SegmentedControl,
  SkeletonList,
  buttonClasses,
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

describe('Button', () => {
  it('defaults to type="button" and applies variant + accent', () => {
    render(
      <Button accent="health" variant="secondary">
        Start
      </Button>,
    );
    const btn = screen.getByRole('button', { name: 'Start' });
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.className).toContain('text-health-light');
    expect(btn.className).toContain('h-11');
  });

  it('builds classes for links too', () => {
    expect(buttonClasses({ accent: 'studio' })).toContain('bg-studio text-studio-on');
  });
});

describe('SegmentedControl', () => {
  it('marks the active option and reports changes', () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        label="Money sections"
        accent="money"
        value="bills"
        onChange={onChange}
        options={[
          { value: 'overview', label: 'Overview' },
          { value: 'bills', label: 'Bills' },
        ]}
      />,
    );
    expect(screen.getByRole('group', { name: 'Money sections' })).toBeTruthy();
    const bills = screen.getByRole('button', { name: 'Bills' });
    expect(bills.getAttribute('aria-pressed')).toBe('true');
    expect(bills.className).toContain('bg-money');
    fireEvent.click(screen.getByRole('button', { name: 'Overview' }));
    expect(onChange).toHaveBeenCalledWith('overview');
  });
});

describe('NumberInput', () => {
  it('opens the decimal keypad, accepts a comma, and rejects letters', () => {
    const onChange = vi.fn();
    render(<NumberInput label="Weight" unit="lb" value="" onChange={onChange} />);
    const input = screen.getByLabelText('Weight');
    expect(input.getAttribute('inputmode')).toBe('decimal');
    fireEvent.change(input, { target: { value: '12,5' } });
    expect(onChange).toHaveBeenLastCalledWith('12.5');
    onChange.mockClear();
    fireEvent.change(input, { target: { value: '12a' } });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('numeric mode rejects decimals', () => {
    const onChange = vi.fn();
    render(<NumberInput label="Reps" mode="numeric" value="" onChange={onChange} />);
    const input = screen.getByLabelText('Reps');
    expect(input.getAttribute('inputmode')).toBe('numeric');
    fireEvent.change(input, { target: { value: '8.5' } });
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('BottomSheet', () => {
  function Harness({ onClose }: { onClose: () => void }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Open
        </button>
        <BottomSheet
          open={open}
          onClose={() => {
            onClose();
            setOpen(false);
          }}
          title="Quick add"
        >
          <button type="button">Inside</button>
        </BottomSheet>
      </>
    );
  }

  function openSheet() {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const opener = screen.getByRole('button', { name: 'Open' });
    opener.focus();
    fireEvent.click(opener);
    return { onClose, opener };
  }

  it('is a labelled modal dialog that takes focus and locks scroll', () => {
    openSheet();
    const dialog = screen.getByRole('dialog', { name: 'Quick add' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close' }));
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('closes on Escape and gives focus back', () => {
    const { onClose, opener } = openSheet();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe('');
  });

  it('closes on the backdrop and the close button', () => {
    const { onClose } = openSheet();
    fireEvent.click(screen.getByTestId('sheet-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('keeps Tab inside the sheet', () => {
    openSheet();
    const close = screen.getByRole('button', { name: 'Close' });
    const inside = screen.getByRole('button', { name: 'Inside' });
    inside.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(inside);
  });
});
