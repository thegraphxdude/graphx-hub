import { LayoutDashboard } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useLogout, useMe } from '../auth/auth';
import { Button, Card, SectionHeader } from '../ui';
import { Placeholder } from './Placeholder';

/** "Wed, Dec 2" in Pavel's timezone. */
export function formatToday(date = new Date()) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Winnipeg',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

/** Dashboard placeholder; the real cards arrive in step 5.1. Lives inside the AppShell. */
export default function Today() {
  const navigate = useNavigate();
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <>
      {/* Date only until the streak is defined (decision 2026-12-02). */}
      <SectionHeader status={formatToday()} title="Today" />

      <div className="mt-4 flex flex-col gap-3">
        <Placeholder
          icon={LayoutDashboard}
          accent="neutral"
          title="Dashboard"
          comingIn="step 5.1"
        />

        {/* Log out lives here until there is a settings screen. */}
        <Card>
          <p className="font-semibold">Logged in as {user?.name}</p>
          <div className="mt-3">
            <Button
              variant="secondary"
              onClick={() =>
                logout.mutate(undefined, {
                  onSettled: () => void navigate('/login', { replace: true }),
                })
              }
              disabled={logout.isPending}
            >
              {logout.isPending ? 'Logging out…' : 'Log out'}
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
