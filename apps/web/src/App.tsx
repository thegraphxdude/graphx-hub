import { Navigate, Route, Routes } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import Login from './screens/Login';
import Today from './screens/Today';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* Every app route goes inside RequireAuth. */}
      <Route element={<RequireAuth />}>
        <Route path="/today" element={<Today />} />
      </Route>
      <Route path="*" element={<Navigate to="/today" replace />} />
    </Routes>
  );
}
