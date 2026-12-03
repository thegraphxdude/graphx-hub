import { useNavigate } from 'react-router';
import { useLogout, useMe } from '../auth/auth';

/** "Wed, Dec 2" in Pavel's timezone. */
export function formatToday(date = new Date()) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Winnipeg',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

/** Placeholder until the dashboard is built; the app shell arrives in step 1.5. */
export default function Today() {
  const navigate = useNavigate();
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <main className="mx-auto min-h-dvh max-w-[390px] px-[18px] pt-12">
      <p className="text-[13px] text-muted">{formatToday()}</p>
      <h1 className="text-[26px] font-bold">Today</h1>

      <div className="mt-4 rounded-[20px] border border-card-border bg-card p-5">
        <p className="font-semibold">Logged in as {user?.name}</p>
        <p className="mt-1 text-[14px] text-muted">Tabs and navigation arrive in step 1.5.</p>
        <button
          type="button"
          onClick={() =>
            logout.mutate(undefined, {
              onSettled: () => void navigate('/login', { replace: true }),
            })
          }
          disabled={logout.isPending}
          className="mt-4 h-11 rounded-full bg-raised px-5 font-semibold disabled:opacity-50"
        >
          {logout.isPending ? 'Logging out…' : 'Log out'}
        </button>
      </div>
    </main>
  );
}
