import { X } from 'lucide-react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { findQuickAction } from '../shell/sections';
import { Placeholder } from './Placeholder';

/**
 * Full-screen flow opened from a Quick add tile (no tab bar).
 * Placeholder until the real flow is built.
 */
export default function QuickActionScreen() {
  const { action: id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const action = findQuickAction(id);

  if (!action) return <Navigate to="/today" replace />;

  // Opened from a tile → go back to that tab. Opened directly (deep link) → Today.
  const cameFromApp = typeof (location.state as { from?: unknown } | null)?.from === 'string';
  function close() {
    if (cameFromApp) void navigate(-1);
    else void navigate('/today', { replace: true });
  }

  return (
    <div className="mx-auto min-h-dvh max-w-[390px]">
      <header className="flex h-14 items-center gap-2 px-2 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="grid size-11 place-items-center rounded-full text-text focus-visible:outline-2 focus-visible:outline-text"
        >
          <X aria-hidden="true" size={24} strokeWidth={2} />
        </button>
        <h1 className="text-[17px] font-semibold">{action.title}</h1>
      </header>
      <main className="px-[18px] pt-4">
        <Placeholder
          icon={action.icon}
          accent={action.accent}
          title={action.subtitle}
          comingIn={action.comingIn}
        />
      </main>
    </div>
  );
}
