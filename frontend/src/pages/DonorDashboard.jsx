// src/pages/DonorDashboard.jsx
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import StatusBadge from '../components/StatusBadge';
import VerificationBanner from '../components/VerificationBanner';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

// ── Animated counter hook ─────────────────────────────────────────────────────
function useCountUp(target, duration = 1200) {
  const [val, setVal] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    if (target === 0) return;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return val;
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, accentColor, suffix = '' }) {
  const animated = useCountUp(typeof value === 'number' ? value : 0);

  return (
    <div
      className="rounded-2xl p-5 flex items-center gap-4 transition-transform duration-200 hover:-translate-y-1"
      style={{
        background: 'rgba(255,255,255,0.04)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderLeft: `3px solid ${accentColor}`,
      }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ background: `${accentColor}20` }}
      >
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-white leading-none">
          {typeof value === 'number' ? `${animated}${suffix}` : value}
        </p>
        <p className="text-xs mt-1 uppercase tracking-widest font-medium" style={{ color: '#64748b' }}>
          {label}
        </p>
      </div>
    </div>
  );
}

// ── Domain badge ──────────────────────────────────────────────────────────────
function DomainBadge({ type }) {
  const isFood = type === 'food';
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
      style={{
        background: isFood ? 'rgba(16,185,129,0.15)' : 'rgba(6,182,212,0.15)',
        color: isFood ? '#10b981' : '#06b6d4',
        border: `1px solid ${isFood ? 'rgba(16,185,129,0.3)' : 'rgba(6,182,212,0.3)'}`,
      }}
    >
      {isFood ? '🥗' : '💊'} {isFood ? 'Food' : 'Medicine'}
    </span>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function DonorDashboard({ user, onLogout }) {
  const navigate  = useNavigate();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [currentUser, setCurrentUser] = useState(user);

  const refreshUser = () => {
    fetch(`${API_BASE}/api/users/me/`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setCurrentUser(data))
      .catch(() => {});
  };

  useEffect(() => {
    fetch(`${API_BASE}/api/donations/list/`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(data => setDonations(Array.isArray(data) ? data : data.donations ?? []))
      .catch(() => setError('Could not load donations.'))
      .finally(() => setLoading(false));
  }, []);

  // ── Derived stats ──
  const total    = donations.length;
  const pending  = donations.filter(d => d.status === 'pending').length;
  const matched  = donations.filter(d => ['matched','claimed','Matched','Claimed'].includes(d.status)).length;
  const scores   = donations.map(d => d.freshness_score ?? d.viability_score).filter(Boolean);
  const avgScore = scores.length ? Math.round(scores.reduce((a,b) => a+b, 0) / scores.length) : 0;

  const stats = [
    { label: 'Total Donations',   value: total,    icon: '📦', accentColor: '#6366f1' },
    { label: 'Pending',           value: pending,  icon: '⏳', accentColor: '#f59e0b' },
    { label: 'Matched Today',     value: matched,  icon: '✅', accentColor: '#10b981' },
    { label: 'Avg Score',         value: avgScore, icon: '📊', accentColor: '#06b6d4', suffix: '%' },
  ];

  return (
    <div className="min-h-screen flex" style={{ background: '#0a0f1e' }}>
      <Sidebar user={user} onLogout={onLogout} />

      {/* ── Main content ── */}
      <div className="ml-60 flex-1 flex gap-6 p-8">

        {/* ── Left: stats + table ── */}
        <div className="flex-1 min-w-0">

          {/* ── Page header ── */}
          <VerificationBanner user={currentUser} onVerified={refreshUser} />

          <div className="mb-8">
            <p className="text-xs font-medium uppercase tracking-widest mb-1" style={{ color: '#06b6d4' }}>
              Overview
            </p>
            <h1 className="text-3xl font-bold text-white tracking-tight">
              Welcome back{user?.username ? `, ${user.username}` : ''} 👋
            </h1>
            <p className="mt-1 text-sm" style={{ color: '#64748b' }}>
              Here's a summary of your redistribution activity.
            </p>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            {stats.map(s => <StatCard key={s.label} {...s} />)}
          </div>

          {/* Donations table */}
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
            }}
          >
            <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <h2 className="font-semibold text-white">Recent Donations</h2>
              {loading && (
                <span className="text-xs" style={{ color: '#64748b' }}>Loading…</span>
              )}
            </div>

            {error ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm" style={{ color: '#f43f5e' }}>{error}</p>
              </div>
            ) : !loading && donations.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="text-4xl mb-3">📭</p>
                <p className="text-sm font-medium text-white mb-1">No donations yet</p>
                <p className="text-sm" style={{ color: '#64748b' }}>
                  Start by donating food or medicine using the sidebar.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      {['ID', 'Item', 'Type', 'Status', 'Score', 'Date', 'Actions'].map(h => (
                        <th
                          key={h}
                          className="text-left px-6 py-3 text-xs font-medium uppercase tracking-widest"
                          style={{ color: '#64748b' }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {donations.map((d, i) => (
                      <tr
                        key={d.id ?? i}
                        className="transition-colors duration-150"
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <td className="px-6 py-4 font-mono text-xs text-gray-400">
                          #{d.id}
                        </td>
                        <td className="px-6 py-4 font-medium text-white">
                          <div>
                            {d.food_name || d.drug_name || 'Donation Item'}
                            {d.description && (
                              <span className="block text-xs font-normal mt-1" style={{ color: '#94a3b8' }}>
                                {d.description}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <DomainBadge type={d.donation_type ?? d.goods_type ?? 'food'} />
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={d.status ?? 'Pending'} />
                        </td>
                        <td className="px-6 py-4 font-medium" style={{ color: '#f1f5f9' }}>
                          {(d.freshness_score != null || d.viability_score != null)
                            ? (
                              <span className="relative group cursor-help inline-flex items-center">
                                <span>
                                  {d.freshness_score ?? d.viability_score}%
                                  {d.freshness_label && d.freshness_label !== 'Analyzing...' && (
                                    <span className="ml-1 text-xs font-normal" style={{ color: '#94a3b8' }}>({d.freshness_label})</span>
                                  )}
                                </span>
                                {d.shap_explanation && d.shap_explanation.length > 0 && (
                                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-48 z-10">
                                    <div className="bg-gray-800 text-white text-xs rounded-lg py-2 px-3 shadow-lg border border-gray-700">
                                      <p className="font-semibold mb-1 text-gray-300 border-b border-gray-600 pb-1">AI Explanation (SHAP)</p>
                                      {d.shap_explanation.map((feature, idx) => (
                                        <div key={idx} className="flex justify-between items-center mt-1">
                                          <span className="truncate pr-2 opacity-80" title={feature.feature}>{feature.feature.replace('storage_condition_', '').replace('cooking_method_', '')}</span>
                                          <span className={feature.direction === 'positive' ? 'text-indigo-400' : 'text-fuchsia-400'}>
                                            {feature.direction === 'positive' ? '+' : '-'}{Math.abs(feature.impact).toFixed(1)}%
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-800"></div>
                                  </div>
                                )}
                              </span>
                            )
                            : <span title="AI is still analyzing">⏳</span>}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap" style={{ color: '#64748b' }}>
                          {d.created_at
                            ? new Date(d.created_at).toLocaleString('en-IN', {
                                day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'
                              })
                            : '—'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <button
                            onClick={() => {
                              if (window.confirm("Are you sure you want to retract this donation? This action cannot be undone.")) {
                                fetch(`${API_BASE}/api/donations/delete/${d.id}/`, {
                                  method: 'DELETE',
                                  headers: {
                                    'Authorization': `Bearer ${getCookie('access_token') || ''}`
                                  },
                                  credentials: 'include'
                                }).then(res => {
                                  if (res.ok) {
                                    setDonations(donations.filter(item => item.id !== d.id));
                                  } else {
                                    alert("Failed to retract donation.");
                                  }
                                }).catch(err => {
                                  alert("Error retracting donation.");
                                });
                              }
                            }}
                            className="text-fuchsia-400 hover:text-fuchsia-300 text-xs font-medium transition-colors"
                          >
                            Retract
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Quick Donate panel ── */}
        <div className="w-64 flex-shrink-0">
          <div
            className="rounded-2xl p-6 sticky top-8"
            style={{
              background: 'rgba(255,255,255,0.04)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <p className="text-xs font-medium uppercase tracking-widest mb-4" style={{ color: '#64748b' }}>
              Quick Donate
            </p>

            {/* Food button */}
            <button
              onClick={() => navigate('/donate-food')}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-xl font-bold text-white text-sm mb-3 transition-all duration-200 hover:-translate-y-0.5"
              style={{
                background: 'linear-gradient(135deg, #059669, #047857)',
                boxShadow: '0 4px 20px rgba(5,150,105,0.3)',
              }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 28px rgba(5,150,105,0.45)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(5,150,105,0.3)'}
            >
              <span className="text-lg">🥗</span>
              Donate Food
            </button>

            {/* Medicine button */}
            <div className="relative group">
              <button
                onClick={() => user?.can_donate_medicine && navigate('/donate-medicine')}
                disabled={!user?.can_donate_medicine}
                className="w-full flex items-center gap-3 px-4 py-4 rounded-xl font-bold text-white text-sm transition-all duration-200"
                style={{
                  background: user?.can_donate_medicine
                    ? 'linear-gradient(135deg, #0891b2, #0e7490)'
                    : 'rgba(255,255,255,0.05)',
                  color: user?.can_donate_medicine ? '#fff' : '#64748b',
                  boxShadow: user?.can_donate_medicine ? '0 4px 20px rgba(8,145,178,0.3)' : 'none',
                  cursor: user?.can_donate_medicine ? 'pointer' : 'not-allowed',
                }}
                onMouseEnter={e => {
                  if (user?.can_donate_medicine) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 28px rgba(8,145,178,0.45)';
                  }
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = user?.can_donate_medicine
                    ? '0 4px 20px rgba(8,145,178,0.3)' : 'none';
                }}
              >
                <span className="text-lg">💊</span>
                Donate Medicine
              </button>

              {/* Tooltip for disabled state */}
              {!user?.can_donate_medicine && (
                <div
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-52 rounded-xl px-3 py-2 text-xs text-center opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-10"
                  style={{
                    background: '#1a2235',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#94a3b8',
                  }}
                >
                  Only pharmacies, clinics, and organisations can donate medicine.
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="my-6" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }} />

            {/* Activity summary */}
            <p className="text-xs font-medium uppercase tracking-widest mb-3" style={{ color: '#64748b' }}>
              Activity
            </p>
            <div className="space-y-2">
              {[
                { label: 'Total submitted', value: total, color: '#6366f1' },
                { label: 'Awaiting NGO',    value: pending, color: '#f59e0b' },
                { label: 'Successfully matched', value: matched, color: '#10b981' },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: '#64748b' }}>{label}</span>
                  <span className="text-xs font-bold" style={{ color }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── License Verification Card ── */}
          <div
            className="rounded-2xl p-5 mt-4"
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: currentUser?.can_donate_medicine
                ? '1px solid rgba(16,185,129,0.3)'
                : '1px solid rgba(99,102,241,0.25)',
            }}
          >
            <p className="text-xs font-medium uppercase tracking-widest mb-3" style={{ color: '#64748b' }}>
              Medicine License
            </p>

            {currentUser?.can_donate_medicine ? (
              <div className="flex items-center gap-2">
                <span className="text-xl">✅</span>
                <div>
                  <p className="text-sm font-semibold text-white">Verified</p>
                  {currentUser?.license_number && (
                    <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>#{currentUser.license_number}</p>
                  )}
                </div>
              </div>
            ) : (
              <>
                <p className="text-xs mb-3" style={{ color: '#94a3b8' }}>
                  {currentUser?.verification_status === 'pending'
                    ? '🔍 Your license is under review. We\'ll unlock medicine donation once approved.'
                    : currentUser?.verification_status === 'rejected'
                    ? '❌ License rejected. Upload a clearer copy to try again.'
                    : 'Upload your Drug License or Registration Certificate to unlock medicine donations.'}
                </p>
                <VerificationBanner user={currentUser} onVerified={refreshUser} inlineTrigger />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
