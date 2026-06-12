import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider, useUser } from './hooks/useUser';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import ScanResult from './pages/ScanResult';
import History from './pages/History';
import './index.css';

// ── Protected routes ───────────────────────────────────────────
// This checks if user is logged in before showing a page
function AppRoutes() {
  const { user } = useUser();

  return (
    <Routes>

      {/* If logged in go to dashboard, else show landing */}
      <Route 
        path="/" 
        element={!user ? <Landing /> : <Navigate to="/dashboard" replace />} 
      />

      {/* Only show dashboard if logged in */}
      <Route 
        path="/dashboard" 
        element={user ? <Dashboard /> : <Navigate to="/" replace />} 
      />

      {/* Only show scan result if logged in */}
      <Route 
        path="/scan/:scanId" 
        element={user ? <ScanResult /> : <Navigate to="/" replace />} 
      />

      {/* Only show history if logged in */}
      <Route 
        path="/history" 
        element={user ? <History /> : <Navigate to="/" replace />} 
      />

      {/* Any other URL goes back to home */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}

// ── Main App ───────────────────────────────────────────────────
export default function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </UserProvider>
  );
}
