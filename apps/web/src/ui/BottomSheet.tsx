import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type BottomSheetProps = {
  open: boolean;
  /**
   * Called on Escape, backdrop tap and the close button.
   * Step 1.5 also wires the Android back button to this.
   */
  onClose: () => void;
  title: string;
  children: ReactNode;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Modal sheet that slides up from the bottom (Quick add, pickers). */
export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the first control (the close button) so keyboard and screen readers start inside.
    sheet?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !sheet) return;
      // Keep Tab inside the sheet.
      const items = Array.from(sheet.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop: tap to close. Keyboard users close with Escape or the × button. */}
      <div
        role="presentation"
        data-testid="sheet-backdrop"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 motion-safe:animate-[fade-in_150ms_ease-out]"
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative max-h-[90dvh] w-full max-w-[390px] overflow-y-auto rounded-t-[28px] border-t border-card-border bg-card px-[18px] pt-3 pb-[max(24px,env(safe-area-inset-bottom))] motion-safe:animate-[sheet-in_220ms_ease-out]"
      >
        <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-track" />
        <div className="mt-4 mb-4 flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-[22px] font-bold">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-raised text-text focus-visible:outline-2 focus-visible:outline-text"
          >
            <X aria-hidden="true" size={20} strokeWidth={2} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
