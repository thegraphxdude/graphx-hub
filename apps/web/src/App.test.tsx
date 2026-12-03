import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubHealth(body: unknown) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: () => Promise.resolve(body) }));
}

describe('App', () => {
  it('shows "API connected" when /health answers { ok: true, db: true }', async () => {
    stubHealth({ ok: true, db: true });
    render(<App />);
    expect(screen.getByRole('heading', { name: 'GraphX Hub' })).toBeTruthy();
    expect(await screen.findByText('API connected')).toBeTruthy();
  });

  it('shows "Database offline" when /health reports db: false', async () => {
    stubHealth({ ok: false, db: false });
    render(<App />);
    expect(await screen.findByText('Database offline')).toBeTruthy();
  });

  it('shows "API offline" when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));
    render(<App />);
    expect(await screen.findByText('API offline')).toBeTruthy();
  });
});
