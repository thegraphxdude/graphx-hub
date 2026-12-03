import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import Login from './screens/Login';
import Today from './screens/Today';

// Dev-only UI kit gallery; left out of production builds.
const DevUi = import.meta.env.DEV ? lazy(() => import('./screens/DevUi')) : null;

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* Every app route goes inside RequireAuth. */}
      <Route element={<RequireAuth />}>
        <Route path="/today" element={<Today />} />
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
