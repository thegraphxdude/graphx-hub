import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import Login from './screens/Login';
import QuickActionScreen from './screens/QuickActionScreen';
import Today from './screens/Today';
import { AppShell } from './shell/AppShell';
import { NavMemoryProvider } from './shell/NavMemory';
import { SectionLayout } from './shell/SectionLayout';

// Dev-only UI kit gallery; left out of production builds.
const DevUi = import.meta.env.DEV ? lazy(() => import('./screens/DevUi')) : null;

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* Every app route goes inside RequireAuth. */}
      <Route element={<RequireAuth />}>
        <Route element={<NavMemoryProvider />}>
          {/* Tab screens: tab bar + Quick add button. */}
          <Route element={<AppShell />}>
            <Route path="/today" element={<Today />} />
            <Route
              path="/health/:segment?"
              element={<SectionLayout key="health" section="health" />}
            />
            <Route
              path="/money/:segment?"
              element={<SectionLayout key="money" section="money" />}
            />
            <Route
              path="/studio/:segment?"
              element={<SectionLayout key="studio" section="studio" />}
            />
          </Route>
          {/* Full-screen flows: no tab bar. */}
          <Route path="/add/:action" element={<QuickActionScreen />} />
        </Route>
        {DevUi && (
          <Route
            path="/dev/ui"
            element={
              <Suspense fallback={null}>
                <DevUi />
              </Suspense>
            }
          />
        )}
      </Route>
      <Route path="*" element={<Navigate to="/today" replace />} />
    </Routes>
  );
}
