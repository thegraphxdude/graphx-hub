import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('shows "API connected" when /ping answers { ok: true }', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ json: () => Promise.resolve({ ok: true }) }),
    );
    render(<App />);
    expect(screen.getByRole('heading', { name: 'GraphX Hub' })).toBeTruthy();
    expect(await screen.findByText('API connected')).toBeTruthy();
  });

  it('shows "API offline" when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));
    render(<App />);
    expect(await screen.findByText('API offline')).toBeTruthy();
  });
});
