import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { QUICK_ACTIONS, SECTIONS } from './sections';

const USER = { id: 'u1', email: 'pavel@example.com', name: 'Pavel' };

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify({ user: USER }), {
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    ),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** Shows the current path and stands in for the Android back button. */
function Probe() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <output data-testid="path">{location.pathname}</output>
      <button type="button" data-testid="back" onClick={() => void navigate(-1)} />
    </>
  );
}

function renderAt(path: string) {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
        <Probe />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const path = () => screen.getByTestId('path').textContent;
const back = () => act(() => fireEvent.click(screen.getByTestId('back')));
const tab = (name: string) =>
  within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name });
const segment = (name: string) => screen.getByRole('button', { name });

describe('tab bar', () => {
  it('opens each tab and marks it active', async () => {
    renderAt('/today');
    await screen.findByRole('heading', { name: 'Today' });
    expect(tab('Today').getAttribute('aria-current')).toBe('page');

    fireEvent.click(tab('Health'));
    expect(await screen.findByRole('heading', { name: 'Health' })).toBeTruthy();
    expect(path()).toBe('/health/workout');
    expect(tab('Health').getAttribute('aria-current')).toBe('page');
    expect(tab('Today').getAttribute('aria-current')).toBeNull();

    fireEvent.click(tab('Money'));
    expect(path()).toBe('/money/overview');
    fireEvent.click(tab('Studio'));
    expect(path()).toBe('/studio/projects');

    // Tab switches are history entries: Back returns to the previous tab.
    back();
    expect(path()).toBe('/money/overview');
  });

  it('remembers the last segment of each section', async () => {
    renderAt('/health/workout');
    await screen.findByRole('heading', { name: 'Health' });
    fireEvent.click(segment('Food'));
    fireEvent.click(tab('Money'));
    fireEvent.click(tab('Health'));
    expect(path()).toBe('/health/food');
    expect(segment('Food').getAttribute('aria-pressed')).toBe('true');
  });
});

describe('segmented control', () => {
  it.each(Object.values(SECTIONS))('switches every $title segment', async (section) => {
    renderAt(`/${section.id}`);
    await screen.findByRole('heading', { name: section.title });
    for (const s of section.segments) {
      fireEvent.click(segment(s.label));
      expect(path()).toBe(`/${section.id}/${s.value}`);
      expect(segment(s.label).getAttribute('aria-pressed')).toBe('true');
      expect(screen.getByText(`Coming in ${s.comingIn}`)).toBeTruthy();
    }
  });

  it('replaces history, so Back leaves the section', async () => {
    renderAt('/today');
    await screen.findByRole('heading', { name: 'Today' });
    fireEvent.click(tab('Health'));
    fireEvent.click(segment('Food'));
    fireEvent.click(segment('Progress'));
    back();
    expect(path()).toBe('/today');
  });

  it('sends an unknown segment to the first one', async () => {
    renderAt('/money/nope');
    await screen.findByRole('heading', { name: 'Money' });
    expect(path()).toBe('/money/overview');
  });
});

describe('Quick add', () => {
  it('opens from the + button and Back closes it without leaving the page', async () => {
    renderAt('/today');
    await screen.findByRole('heading', { name: 'Today' });
    fireEvent.click(tab('Money'));

    fireEvent.click(screen.getByRole('button', { name: 'Quick add' }));
    const sheet = screen.getByRole('dialog', { name: 'Quick add' });
    for (const a of QUICK_ACTIONS) {
      expect(within(sheet).getByRole('link', { name: new RegExp(a.title) })).toBeTruthy();
    }

    back();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(path()).toBe('/money/overview');
    back();
    expect(path()).toBe('/today');
  });

  it('closes with the × button and returns to the same history entry', async () => {
    renderAt('/today');
    await screen.findByRole('heading', { name: 'Today' });
    fireEvent.click(tab('Studio'));
    fireEvent.click(screen.getByRole('button', { name: 'Quick add' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    // The sheet entry was popped, so one Back goes to the previous tab.
    back();
    expect(path()).toBe('/today');
  });

  it('opens a tile screen without the tab bar; Back returns to the tab', async () => {
    renderAt('/today');
    await screen.findByRole('heading', { name: 'Today' });
    fireEvent.click(tab('Health'));
    fireEvent.click(screen.getByRole('button', { name: 'Quick add' }));
    fireEvent.click(screen.getByRole('link', { name: /Scan barcode/ }));

    expect(path()).toBe('/add/scan');
    expect(screen.getByRole('heading', { name: 'Scan barcode' })).toBeTruthy();
    expect(screen.getByText('Coming in step 2.7')).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Main' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(path()).toBe('/health/workout');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('closes a deep-linked tile screen to Today', async () => {
    renderAt('/add/idea');
    await screen.findByRole('heading', { name: 'New idea' });
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(path()).toBe('/today');
  });
});
