import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { useLogin, useMe } from '../auth/auth';

const inputClass =
  'mt-1.5 h-12 w-full rounded-[14px] border border-card-border bg-raised px-4 text-[16px] text-text outline-none placeholder:text-faint focus:border-muted';

/** Only allow redirects back into this app (a path, not a full URL). */
function safeFrom(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  return typeof from === 'string' &&
    from.startsWith('/') &&
    !from.startsWith('//') &&
    from !== '/login'
    ? from
    : '/today';
}

export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const me = useMe();
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const target = safeFrom(location.state);
  if (me.data) return <Navigate to={target} replace />;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    login.mutate(
      { email: email.trim().toLowerCase(), password },
      { onSuccess: () => void navigate(target, { replace: true }) },
    );
  }

  return (
    <main className="mx-auto min-h-dvh max-w-[390px] px-[18px] pt-12">
      <p className="text-[13px] text-muted">GraphX Hub</p>
      <h1 className="text-[26px] font-bold">Log in</h1>

      <form
        onSubmit={onSubmit}
        className="mt-4 rounded-[20px] border border-card-border bg-card p-5"
        noValidate
      >
        <label className="block text-[13px] font-medium text-secondary">
          Email
          <input
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="mt-4 block text-[13px] font-medium text-secondary">
          Password
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        {login.isError && (
          <p role="alert" className="mt-4 text-[14px] text-negative">
            {login.error.message}
          </p>
        )}

        <button
          type="submit"
          disabled={login.isPending || !email.trim() || !password}
          className="mt-5 h-[52px] w-full rounded-full bg-text text-[16px] font-semibold text-bg disabled:opacity-50"
        >
          {login.isPending ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </main>
  );
}
