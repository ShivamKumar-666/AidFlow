import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

function getCookie(name) {
  let v = null;
  if (document.cookie && document.cookie !== '') {
    document.cookie.split(';').forEach(c => {
      c = c.trim();
      if (c.substring(0, name.length + 1) === (name + '='))
        v = decodeURIComponent(c.substring(name.length + 1));
    });
  }
  return v;
}

function Toast({ toasts, removeToast }) {
  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-5 py-3.5 rounded-xl text-white font-semibold text-sm shadow-2xl animate-slide-in
            ${t.type === 'success' ? 'bg-gradient-to-r from-indigo-600 to-indigo-500' : 'bg-gradient-to-r from-fuchsia-700 to-fuchsia-500'}`}
        >
          <span>{t.type === 'success' ? '✓' : '✕'}</span>
          <span>{t.message}</span>
          <button onClick={() => removeToast(t.id)} className="ml-2 opacity-60 hover:opacity-100 text-lg leading-none">&times;</button>
        </div>
      ))}
    </div>
  );
}

export default function AuthPage({ onLogin }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [showRegPw, setShowRegPw] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [donorType, setDonorType] = useState('individual');
  const [licenseFile, setLicenseFile] = useState(null);
  const [licensePreview, setLicensePreview] = useState(null);

  const loginForm = useRef(null);
  const regForm = useRef(null);
  const navigate = useNavigate();

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => removeToast(id), 3800);
  };
  const removeToast = (id) => setToasts(t => t.filter(x => x.id !== id));

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    const data = Object.fromEntries(new FormData(loginForm.current).entries());
    try {
      // Use Django session login endpoint
      const resp = await fetch(`${API_BASE}/api/users/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken') || '' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      // If Django redirected us, it means login succeeded
      if (resp.ok || resp.redirected) {
        // Fetch user profile to know the role, then lift state up to App
        const profileResp = await fetch(`${API_BASE}/api/users/me/`, { credentials: 'include' });
        if (profileResp.ok) {
          const userData = await profileResp.json();
          if (onLogin) onLogin(userData);
          if (userData.role === 'ngo') navigate('/ngo');
          else navigate('/');
        } else {
          navigate('/');
        }
      } else {
        addToast('Invalid username or password.', 'error');
      }
    } catch (err) {
      addToast('Network error: ' + err.message, 'error');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegLoading(true);
    const data = Object.fromEntries(new FormData(regForm.current).entries());
    data.donor_type = donorType;

    try {
      const resp = await fetch(`${API_BASE}/api/users/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken') || '' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (resp.ok) {
        addToast('Account created! Please Sign In.', 'success');
        regForm.current.reset();
        setDonorType('individual');
        setLicenseFile(null);
        setLicensePreview(null);
        setIsSignUp(false);
      } else {
        const err = await resp.json();
        const msg = typeof err === 'object' ? Object.values(err).flat().join(', ') : JSON.stringify(err);
        addToast(msg, 'error');
      }
    } catch (err) {
      addToast('Network error: ' + err.message, 'error');
    } finally {
      setRegLoading(false);
    }
  };

  const handleLicenseChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLicenseFile(file);
    setLicensePreview(URL.createObjectURL(file));
  };

  return (
    <>
      <style>{`
        @keyframes slide-in { from { transform: translateX(120%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .animate-slide-in { animation: slide-in 0.4s cubic-bezier(0.22,1,0.36,1); }
        @keyframes show { 0%,49.99% { opacity:0; z-index:1; } 50%,100% { opacity:1; z-index:5; } }
        .panel-signup { animation: show 0.6s; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <Toast toasts={toasts} removeToast={removeToast} />

      <div
        className="min-h-screen flex items-center justify-center p-5 relative"
        style={{ background: 'linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)' }}
      >
        {/* Back to Home */}
        <a
          href="/"
          className="fixed top-5 left-5 text-white/70 hover:text-white text-sm font-semibold flex items-center gap-2 z-10 transition"
          onClick={(e) => { e.preventDefault(); navigate('/landing'); }}
        >
          ← Back to Home
        </a>

        {/* Auth Card */}
        <div className="relative bg-white rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.3)] overflow-hidden w-[800px] max-w-full min-h-[560px]">

          {/* Sign In Panel */}
          <div
            className="absolute top-0 h-full w-1/2 flex items-center justify-center transition-all duration-[600ms] ease-in-out"
            style={{
              left: 0,
              zIndex: isSignUp ? 1 : 2,
              transform: isSignUp ? 'translateX(100%)' : 'translateX(0)',
              opacity: isSignUp ? 0 : 1,
            }}
          >
            <form ref={loginForm} onSubmit={handleLogin} className="flex flex-col items-center w-full px-10 text-center">
              <h1 className="text-2xl font-extrabold text-gray-900">Welcome Back</h1>
              <div className="my-2 text-3xl">💊</div>
              <p className="text-gray-500 text-sm mt-1 mb-4">Sign in to your AidFlow account</p>

              <input name="username" type="text" placeholder="Username" required
                className="w-full bg-gray-100 border-2 border-transparent rounded-xl px-4 py-3 text-sm mb-2 outline-none focus:border-indigo-500 focus:bg-white transition" />
              <div className="relative w-full mb-2">
                <input name="password" type={showLoginPw ? 'text' : 'password'} placeholder="Password" required
                  className="w-full bg-gray-100 border-2 border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white transition" />
                <button type="button" onClick={() => setShowLoginPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-600 transition text-sm">
                  {showLoginPw ? '🙈' : '👁️'}
                </button>
              </div>

              <button type="submit" disabled={loginLoading}
                className="mt-3 w-full py-3.5 rounded-xl font-bold text-white text-sm transition hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg,#059669,#047857)' }}>
                {loginLoading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          </div>

          {/* Sign Up Panel */}
          <div
            className={`absolute top-0 h-full w-1/2 flex items-center justify-center transition-all duration-[600ms] ease-in-out ${isSignUp ? 'panel-signup' : ''}`}
            style={{
              left: 0,
              zIndex: isSignUp ? 5 : 1,
              transform: isSignUp ? 'translateX(100%)' : 'translateX(0)',
              opacity: isSignUp ? 1 : 0,
            }}
          >
            <form ref={regForm} onSubmit={handleRegister} className="flex flex-col items-center w-full px-10 text-center h-full overflow-y-auto py-8 hide-scrollbar">
              <h1 className="text-2xl font-extrabold text-gray-900">Create Account</h1>
              <div className="my-2 text-3xl">🌱</div>
              <p className="text-gray-500 text-sm mt-1 mb-3">Join the AidFlow redistribution network</p>

              <input name="username" type="text" placeholder="Username" required
                className="w-full bg-gray-100 border-2 border-transparent rounded-xl px-4 py-3 text-sm mb-2 outline-none focus:border-indigo-500 focus:bg-white transition" />
              <input name="email" type="email" placeholder="Email" required
                className="w-full bg-gray-100 border-2 border-transparent rounded-xl px-4 py-3 text-sm mb-2 outline-none focus:border-indigo-500 focus:bg-white transition" />
              <select name="role"
                className="w-full bg-gray-100 border-2 border-transparent rounded-xl px-4 py-3 text-sm mb-2 outline-none focus:border-indigo-500 focus:bg-white transition"
                onChange={(e) => {
                  const val = e.target.value;
                  const el = document.getElementById('extra-donor-fields');
                  if (el) el.style.display = val === 'donor' ? 'block' : 'none';
                }}>
                <option value="donor">🏠 Donor (Restaurant / Pharmacy / Home)</option>
                <option value="ngo">🏢 NGO / Relief Organisation</option>
                <option value="shelter">⛺ Shelter / Community Kitchen</option>
              </select>

              <div id="extra-donor-fields" className="w-full text-left bg-gray-50 p-3 rounded-xl mb-2 border border-gray-100">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Donor Details (Optional)</label>
                <select
                  name="donor_type"
                  value={donorType}
                  onChange={(e) => setDonorType(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm mb-2"
                >
                  <option value="individual">🏠 Individual</option>
                  <option value="pharmacy">💊 Pharmacy / Clinic</option>
                  <option value="clinic_hospital">🏥 Clinic / Hospital</option>
                  <option value="organization">🏢 Organisation</option>
                </select>
              </div>

              <div className="relative w-full mb-2">
                <input name="password" type={showRegPw ? 'text' : 'password'} placeholder="Password (min 6 chars)" required minLength={6}
                  className="w-full bg-gray-100 border-2 border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white transition" />
                <button type="button" onClick={() => setShowRegPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-600 transition text-sm">
                  {showRegPw ? '🙈' : '👁️'}
                </button>
              </div>

              <button type="submit" disabled={regLoading}
                className="mt-3 w-full py-3.5 rounded-xl font-bold text-white text-sm transition hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg,#059669,#047857)' }}>
                {regLoading ? 'Creating…' : 'Sign Up'}
              </button>
            </form>
          </div>

          {/* Sliding Overlay */}
          <div
            className="absolute top-0 left-1/2 w-1/2 h-full overflow-hidden z-[100] transition-transform duration-[600ms] ease-in-out"
            style={{ transform: isSignUp ? 'translateX(-100%)' : 'translateX(0)' }}
          >
            <div
              className="relative h-full w-[200%] -left-full transition-transform duration-[600ms] ease-in-out"
              style={{
                background: 'linear-gradient(135deg,#064e3b,#059669)',
                transform: isSignUp ? 'translateX(50%)' : 'translateX(0)',
              }}
            >
              {/* Left panel — shown when signup is active */}
              <div className="absolute left-0 top-0 h-full w-1/2 flex flex-col items-center justify-center px-10 text-center text-white"
                style={{ transform: isSignUp ? 'translateX(0)' : 'translateX(-20%)' }}>
                <h2 className="text-2xl font-black mb-3">Welcome Back!</h2>
                <p className="text-white/80 text-sm mb-6">Already have an account? Sign in to continue your mission.</p>
                <button onClick={() => setIsSignUp(false)}
                  className="border-2 border-white text-white px-9 py-3 rounded-xl font-bold text-sm hover:bg-white/10 transition">
                  Sign In
                </button>
              </div>
              {/* Right panel — shown when signin is active */}
              <div className="absolute right-0 top-0 h-full w-1/2 flex flex-col items-center justify-center px-10 text-center text-white"
                style={{ transform: isSignUp ? 'translateX(20%)' : 'translateX(0)' }}>
                <h2 className="text-2xl font-black mb-3">Hello, Friend!</h2>
                <p className="text-white/80 text-sm mb-6">Start your journey with AidFlow and help redistribute food & medicine using AI.</p>
                <button onClick={() => setIsSignUp(true)}
                  className="border-2 border-white text-white px-9 py-3 rounded-xl font-bold text-sm hover:bg-white/10 transition">
                  Sign Up
                </button>
              </div>
            </div>
          </div>

          {/* Mobile toggle */}
          <div className="md:hidden flex justify-center gap-3 p-4 bg-gray-50 border-t border-gray-200 absolute bottom-0 w-full">
            <button onClick={() => setIsSignUp(false)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition ${!isSignUp ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
              Sign In
            </button>
            <button onClick={() => setIsSignUp(true)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition ${isSignUp ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
