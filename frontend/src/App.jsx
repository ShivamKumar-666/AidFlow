// src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Pages
import LandingPage        from './pages/LandingPage';
import AuthPage           from './pages/AuthPage';
import DonorDashboard     from './pages/DonorDashboard';

// Components (full implementations — Claude placed them in /components)
import NGODashboard       from './components/NGODashboard';
import MapView            from './components/MapView';
import AgentDashboard     from './components/AgentDashboard';
import FoodDonorForm      from './components/FoodDonorForm';
import MedicineDonorForm  from './components/MedicineDonorForm';
import CookieConsent      from './components/CookieConsent';
import ProfilePage        from './pages/ProfilePage';
import ShelterDashboard   from './components/ShelterDashboard';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

// ── Auth guards ────────────────────────────────────────────────────────────────
function PublicRoute({ user, children }) {
  if (!user) return children;
  return <Navigate to={user.role === 'ngo' ? '/ngo' : user.role === 'shelter' ? '/shelter' : '/'} replace />;
}

function ProtectedRoute({ user, children, allowedRoles }) {
  if (!user) return <Navigate to="/landing" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role))
    return <Navigate to={user.role === 'ngo' ? '/ngo' : user.role === 'shelter' ? '/shelter' : '/'} replace />;
  return children;
}

// ── Full-screen spinner ────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0f1e' }}>
      <div
        className="w-10 h-10 rounded-full border-4 animate-spin"
        style={{ borderColor: '#1e2d40', borderTopColor: '#06b6d4' }}
      />
    </div>
  );
}

// ── Helper — decorate user with computed flags ────────────────────────────────
function decorateUser(data) {
  // Let the backend decide if they can donate medicine based on verification status
  return data;
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/users/me/`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => setUser(decorateUser(data)))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleLogin = (userData) => setUser(decorateUser(userData));

  const handleLogout = async () => {
    try { await fetch(`${API_BASE}/api/users/logout/`, { method: 'POST', credentials: 'include' }); } catch {}
    setUser(null);
  };

  if (loading) return <Spinner />;

  return (
    <Router>
      <Routes>
        {/* ── Public ── */}
        <Route path="/landing" element={
          <PublicRoute user={user}><LandingPage /></PublicRoute>
        } />
        <Route path="/auth" element={
          <PublicRoute user={user}>
            <AuthPage onLogin={handleLogin} />
          </PublicRoute>
        } />

        {/* ── Donor routes ── */}
        <Route path="/" element={
          <ProtectedRoute user={user} allowedRoles={['donor']}>
            <DonorDashboard user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        } />
        <Route path="/donate-food" element={
          <ProtectedRoute user={user} allowedRoles={['donor']}>
            <FoodDonorForm user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        } />
        <Route path="/donate-medicine" element={
          <ProtectedRoute user={user} allowedRoles={['donor']}>
            {user?.can_donate_medicine
              ? <MedicineDonorForm user={user} onLogout={handleLogout} />
              : <Navigate to="/" replace />}
          </ProtectedRoute>
        } />

        {/* ── NGO routes ── */}
        <Route path="/ngo" element={
          <ProtectedRoute user={user} allowedRoles={['ngo']}>
            <NGODashboard user={user} onLogout={handleLogout} initialTab="food" />
          </ProtectedRoute>
        } />
        <Route path="/ngo/inventory" element={
          <ProtectedRoute user={user} allowedRoles={['ngo']}>
            <NGODashboard user={user} onLogout={handleLogout} initialTab="inventory" />
          </ProtectedRoute>
        } />
        <Route path="/ngo/history" element={
          <ProtectedRoute user={user} allowedRoles={['ngo']}>
            <NGODashboard user={user} onLogout={handleLogout} initialTab="history" />
          </ProtectedRoute>
        } />

        {/* ── Shelter routes ── */}
        <Route path="/shelter" element={
          <ProtectedRoute user={user} allowedRoles={['shelter']}>
            <ShelterDashboard user={user} onLogout={handleLogout} initialTab="dashboard" />
          </ProtectedRoute>
        } />
        <Route path="/shelter/broadcasts" element={
          <ProtectedRoute user={user} allowedRoles={['shelter']}>
            <ShelterDashboard user={user} onLogout={handleLogout} initialTab="broadcasts" />
          </ProtectedRoute>
        } />
        <Route path="/shelter/inventory" element={
          <ProtectedRoute user={user} allowedRoles={['shelter']}>
            <ShelterDashboard user={user} onLogout={handleLogout} initialTab="inventory" />
          </ProtectedRoute>
        } />

        {/* ── Shared protected routes (both roles) ── */}
        <Route path="/profile" element={
          <ProtectedRoute user={user}>
            <ProfilePage user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        } />
        <Route path="/agent" element={
          <ProtectedRoute user={user}>
            <AgentDashboard user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        } />
        <Route path="/map" element={
          <ProtectedRoute user={user}>
            <MapView user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        } />

        {/* ── Fallback ── */}
        <Route path="*" element={
          user
            ? <Navigate to={user.role === 'ngo' ? '/ngo' : user.role === 'shelter' ? '/shelter' : '/'} replace />
            : <Navigate to="/landing" replace />
        } />
      </Routes>
      <CookieConsent />
    </Router>
  );
}
