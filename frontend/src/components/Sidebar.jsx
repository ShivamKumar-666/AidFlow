// src/components/Sidebar.jsx
import { useNavigate, useLocation } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

function getCookie(name) {
  let v = null;
  if (document.cookie && document.cookie !== '') {
    document.cookie.split(';').forEach(c => {
      c = c.trim();
      if (c.substring(0, name.length + 1) === name + '=')
        v = decodeURIComponent(c.substring(name.length + 1));
    });
  }
  return v;
}

// ── Icons (inline SVG — no extra dependency) ──────────────────────────────────
const Icon = {
  Home: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/>
      <path d="M9 21V12h6v9"/>
    </svg>
  ),
  Leaf: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M11 20A7 7 0 014 13c0-6 7-11 7-11s7 5 7 11a7 7 0 01-7 7z"/>
      <path d="M11 20v-9"/>
    </svg>
  ),
  Pill: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M10.5 20H4a2 2 0 01-2-2V6a2 2 0 012-2h16a2 2 0 012 2v7"/>
      <circle cx="17" cy="17" r="5"/>
      <path d="M14.5 19.5l5-5"/>
    </svg>
  ),
  Map: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
      <line x1="8" y1="2" x2="8" y2="18"/>
      <line x1="16" y1="6" x2="16" y2="22"/>
    </svg>
  ),
  Shield: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  LogOut: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
      <polyline points="16 17 21 12 16 7"/>
      <line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Archive: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <polyline points="21 8 21 21 3 21 3 8"></polyline>
      <rect x="1" y="3" width="22" height="5"></rect>
      <line x1="10" y1="12" x2="14" y2="12"></line>
    </svg>
  ),
  Package: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
      <line x1="12" y1="22.08" x2="12" y2="12"></line>
    </svg>
  ),
};

export default function Sidebar({ user, onLogout }) {
  const navigate  = useNavigate();
  const { pathname } = useLocation();

  const donorNav = [
    { label: 'Dashboard',       icon: Icon.Home,   path: '/' },
    { label: 'Donate Food',     icon: Icon.Leaf,   path: '/donate-food' },
    ...(user?.can_donate_medicine
      ? [{ label: 'Donate Medicine', icon: Icon.Pill, path: '/donate-medicine' }]
      : []),
    { label: 'Logistics Map',   icon: Icon.Map,    path: '/map' },
    { label: 'My Profile',      icon: Icon.User,   path: '/profile' },
  ];

  const ngoNav = [
    { label: 'Dashboard',       icon: Icon.Home,   path: '/ngo' },
    { label: 'My Inventory',    icon: Icon.Package,path: '/ngo/inventory' },
    { label: 'History',         icon: Icon.Archive,path: '/ngo/history' },
    { label: 'Logistics Map',   icon: Icon.Map,    path: '/map' },
    { label: 'My Profile',      icon: Icon.User,   path: '/profile' },
  ];

  const shelterNav = [
    { label: 'Dashboard',       icon: Icon.Home,   path: '/shelter' },
    { label: 'My Broadcasts',   icon: Icon.Archive,path: '/shelter/broadcasts' },
    { label: 'NGO Inventory',   icon: Icon.Package,path: '/shelter/inventory' },
    { label: 'Logistics Map',   icon: Icon.Map,    path: '/map' },
    { label: 'My Profile',      icon: Icon.User,   path: '/profile' },
  ];

  const navItems = user?.role === 'ngo' ? ngoNav : user?.role === 'shelter' ? shelterNav : donorNav;

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE}/api/users/logout/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRFToken': getCookie('csrftoken') || '' },
      });
    } catch (_) {}
    if (onLogout) onLogout();
    navigate('/landing');
  };

  const isActive = (path) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  return (
    <aside
      style={{ background: '#0d1526', borderRight: '1px solid #1e2d40' }}
      className="fixed left-0 top-0 h-screen w-60 flex flex-col z-40 select-none"
    >
      {/* ── Logo + user info ── */}
      <div className="px-5 pt-6 pb-5" style={{ borderBottom: '1px solid #1e2d40' }}>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl">💊</span>
          <span className="text-lg font-bold tracking-tight text-white">AidFlow</span>
        </div>
        {user && (
          <div>
            <p className="text-sm font-medium text-white truncate">{user.username}</p>
            <p className="text-xs mt-0.5 uppercase tracking-widest"
               style={{ color: user.role === 'ngo' ? '#06b6d4' : '#10b981' }}>
              {user.role === 'ngo' ? 'NGO' : user.donor_type ?? 'Donor'}
            </p>
          </div>
        )}
      </div>

      {/* ── Nav items ── */}
      <nav className="flex-1 py-4 space-y-1 overflow-y-auto overflow-x-hidden">
        {navItems.map(({ label, icon: NavIcon, path }) => {
          const active = isActive(path);
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="w-full flex items-center gap-3 px-5 text-sm font-medium transition-all duration-200 group"
              style={{
                height: 44,
                borderLeft: active ? '3px solid #06b6d4' : '3px solid transparent',
                background: active ? 'rgba(6,182,212,0.08)' : 'transparent',
                color: active ? '#06b6d4' : '#64748b',
                paddingLeft: active ? '17px' : '20px',
              }}
              onMouseEnter={e => {
                if (!active) {
                  e.currentTarget.style.transform = 'translateX(4px)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                  e.currentTarget.style.color = '#f1f5f9';
                }
              }}
              onMouseLeave={e => {
                if (!active) {
                  e.currentTarget.style.transform = 'translateX(0)';
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#64748b';
                }
              }}
            >
              <NavIcon />
              {label}
            </button>
          );
        })}
      </nav>

      {/* ── Logout ── */}
      <div className="p-4" style={{ borderTop: '1px solid #1e2d40' }}>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
          style={{ color: '#64748b' }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(244,63,94,0.1)';
            e.currentTarget.style.color = '#f43f5e';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '#64748b';
          }}
        >
          <Icon.LogOut />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
