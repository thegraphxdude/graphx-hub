import { Outlet } from 'react-router';
import { QuickAdd } from './QuickAdd';
import { TabBar } from './TabBar';

/** Layout for the four tab screens: page content, + button, Quick add sheet and tab bar. */
export function AppShell() {
  return (
    <>
      {/* Bottom padding clears the tab bar (80 px) and the + button (58 px + gap). */}
      <main className="mx-auto min-h-dvh max-w-[390px] px-[18px] pt-12 pb-[calc(80px+58px+32px+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
      <QuickAdd />
      <TabBar />
    </>
  );
}
