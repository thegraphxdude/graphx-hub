import { Navigate, Outlet, useLocation } from 'react-router';
import { useMe } from './auth';

/** Wraps every app route: shows the page only when logged in, otherwise sends you to /login. */
export function RequireAuth() {
  const location = useLocation();
  const me = useMe();

  if (me.isPending) {
    return (
      <main className="mx-auto max-w-[390px] px-[18px] pt-12" aria-busy="true">
        <span className="sr-only">Loading…</span>
        <div className="h-4 w-32 animate-pulse rounded-full bg-raised" />
        <div className="mt-3 h-7 w-24 animate-pulse rounded-full bg-raised" />
        <div className="mt-6 h-40 animate-pulse rounded-[20px] bg-card" />
      </main>
    );
  }

  if (me.isError) {
    return (
      <main className="mx-auto max-w-[390px] px-[18px] pt-12">
        <p className="text-[13px] text-muted">GraphX Hub</p>
        <h1 className="text-[26px] font-bold">Offline</h1>
        <div className="mt-4 rounded-[20px] border border-card-border bg-card p-5">
          <p role="alert" className="text-secondary">
            {me.error.message}
          </p>
          <button
            type="button"
            onClick={() => void me.refetch()}
            className="mt-4 h-11 rounded-full bg-raised px-5 font-semibold"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (!me.data) {
    const from = location.pathname + location.search;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  return <Outlet />;
}
