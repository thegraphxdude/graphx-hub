import { Plus } from 'lucide-react';
import { useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { BottomSheet, accentClasses, cx } from '../ui';
import { QUICK_ACTIONS, type QuickAction } from './sections';

type SheetState = { sheet?: 'quickAdd' } | null;

/**
 * Floating + button and the Quick add sheet.
 * The open sheet is its own history entry (location.state.sheet), so the
 * Android back button closes it before leaving the page.
 */
export function QuickAdd() {
  const location = useLocation();
  const navigate = useNavigate();
  const open = (location.state as SheetState)?.sheet === 'quickAdd';
  // True when this session pushed the sheet entry; after a reload we can't be
  // sure the entry below is ours, so we close by replacing instead of going back.
  const pushedRef = useRef(false);

  function openSheet() {
    pushedRef.current = true;
    void navigate(location.pathname + location.search, { state: { sheet: 'quickAdd' } });
  }

  function closeSheet() {
    if (pushedRef.current) {
      pushedRef.current = false;
      void navigate(-1);
    } else {
      void navigate(location.pathname + location.search, { replace: true, state: null });
    }
  }

  const health = QUICK_ACTIONS.filter((a) => a.accent === 'health');
  const other = QUICK_ACTIONS.filter((a) => a.accent !== 'health');

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(80px+16px+env(safe-area-inset-bottom))] z-30">
        <div className="mx-auto flex max-w-[390px] justify-end px-[18px]">
          <button
            type="button"
            aria-label="Quick add"
            aria-haspopup="dialog"
            onClick={openSheet}
            className="pointer-events-auto grid size-[58px] place-items-center rounded-full bg-text text-bg shadow-lg shadow-black/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
          >
            <Plus aria-hidden="true" size={28} strokeWidth={2} />
          </button>
        </div>
      </div>

      <BottomSheet open={open} onClose={closeSheet} title="Quick add">
        <h3 className="mb-3 text-[13px] font-semibold tracking-wide text-muted uppercase">
          Health
        </h3>
        <div className="grid grid-cols-2 gap-[10px]">
          {health.map((a) => (
            <Tile
              key={a.id}
              action={a}
              from={location.pathname}
              onPick={() => (pushedRef.current = false)}
            />
          ))}
        </div>
        <div className="mt-[18px] grid grid-cols-2 gap-[10px]">
          {other.map((a) => (
            <Tile
              key={a.id}
              action={a}
              from={location.pathname}
              onPick={() => (pushedRef.current = false)}
            />
          ))}
        </div>
      </BottomSheet>
    </>
  );
}

function Tile({ action, from, onPick }: { action: QuickAction; from: string; onPick: () => void }) {
  const a = accentClasses[action.accent];
  const Icon = action.icon;
  return (
    // replace: the tile's screen takes the sheet's history entry, so Back returns to the tab.
    <Link
      to={`/add/${action.id}`}
      replace
      state={{ from }}
      onClick={onPick}
      className={cx(
        'flex min-h-[96px] flex-col rounded-card-sm p-[14px]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text',
        a.tint,
      )}
    >
      <Icon aria-hidden="true" className={a.text} size={24} strokeWidth={2} />
      <span className="mt-auto pt-3 text-[16px] leading-tight font-semibold">{action.title}</span>
      <span className={cx('mt-0.5 text-[14px]', a.light)}>{action.subtitle}</span>
    </Link>
  );
}
