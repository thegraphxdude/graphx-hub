import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Outlet } from 'react-router';
import type { SectionId } from './sections';

type Memory = Partial<Record<SectionId, string>>;

type NavMemory = {
  lastSegment: Memory;
  remember: (section: SectionId, segment: string) => void;
};

const NavMemoryContext = createContext<NavMemory | null>(null);

/**
 * Remembers the last segment opened in each section for this session,
 * so tapping the Health tab reopens Food if that's where you were.
 * Layout route: wraps the tab screens and full-screen flows.
 */
export function NavMemoryProvider() {
  const [lastSegment, setLastSegment] = useState<Memory>({});
  const remember = useCallback((section: SectionId, segment: string) => {
    setLastSegment((m) => (m[section] === segment ? m : { ...m, [section]: segment }));
  }, []);
  const value = useMemo(() => ({ lastSegment, remember }), [lastSegment, remember]);
  return (
    <NavMemoryContext.Provider value={value}>
      <Outlet />
    </NavMemoryContext.Provider>
  );
}

export function useNavMemory() {
  const memory = useContext(NavMemoryContext);
  if (!memory) throw new Error('useNavMemory must be used inside NavMemoryProvider');
  return memory;
}
