import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { formatToday } from './screens/Today';

const USER = { id: 'u1', email: 'pavel@example.com', name: 'Pavel' };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

type Handler = (path: string, init?: RequestInit) => Response | Promise<Response>;

/** Routes fetch calls by API path (the part after the host). */
function stubApi(handler: Handler) {
  const fetchMock = vi.fn((url: string, init?: RequestInit) =>
    Promise.resolve(handler(new URL(url).pathname, init)),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function renderAt(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function fillLogin(email: string, password: string) {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
}

describe('auth guard', () => {
  it('sends you to the login screen when not logged in', async () => {
    stubApi(() => json({ error: 'Not logged in' }, 401));
    renderAt('/today');
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeTruthy();
  });

  it('shows the app when the session is valid', async () => {
    stubApi(() => json({ user: USER }));
    renderAt('/today');
    expect(await screen.findByText('Logged in as Pavel')).toBeTruthy();
  });

  it('sends unknown paths to /today', async () => {
    stubApi(() => json({ user: USER }));
    renderAt('/nope');
    expect(await screen.findByRole('heading', { name: 'Today' })).toBeTruthy();
  });

  it('shows an offline message with a retry button when the API is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    renderAt('/today');
    expect(await screen.findByRole('heading', { name: 'Offline' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
  });
});

describe('login screen', () => {
  it('shows the error message on a wrong password', async () => {
    stubApi((path) =>
      path === '/auth/login'
        ? json({ error: 'Email or password is incorrect' }, 401)
        : json({ error: 'Not logged in' }, 401),
    );
    renderAt('/login');
    await screen.findByRole('heading', { name: 'Log in' });
    fillLogin('pavel@example.com', 'wrong');
    expect((await screen.findByRole('alert')).textContent).toBe('Email or password is incorrect');
  });

  it('logs in, sends a lower-cased email, and lands on /today', async () => {
    const fetchMock = stubApi((path) =>
      path === '/auth/login' ? json({ user: USER }) : json({ error: 'Not logged in' }, 401),
    );
    renderAt('/today');
    await screen.findByRole('heading', { name: 'Log in' });
    fillLogin(' Pavel@Example.com ', 'secret');

    expect(await screen.findByText('Logged in as Pavel')).toBeTruthy();
    const loginCall = fetchMock.mock.calls.find(([url]) => url.endsWith('/auth/login'));
    expect(loginCall?.[1]?.credentials).toBe('include');
    expect(JSON.parse(String(loginCall?.[1]?.body))).toEqual({
      email: 'pavel@example.com',
      password: 'secret',
    });
  });

  it('logs out back to the login screen', async () => {
    stubApi((path) =>
      path === '/auth/logout' ? new Response(null, { status: 204 }) : json({ user: USER }),
    );
    renderAt('/today');
    fireEvent.click(await screen.findByRole('button', { name: 'Log out' }));
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeTruthy();
  });
});

describe('dev UI kit', () => {
  it('renders the /dev/ui gallery in dev builds', async () => {
    stubApi(() => json({ user: USER }));
    renderAt('/dev/ui');
    expect(await screen.findByRole('heading', { name: 'UI kit' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Calories 47% of goal' })).toBeTruthy();
  });
});

describe('formatToday', () => {
  it('uses the America/Winnipeg date', () => {
    // 03:00 UTC on Dec 3 is still 9 pm on Wed, Dec 2 in Winnipeg.
    expect(formatToday(new Date('2026-12-03T03:00:00Z'))).toBe('Wed, Dec 2');
  });
});
