import { useState, useRef } from 'react';
import Sidebar from '../components/Sidebar';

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

export default function ProfilePage({ user, onLogout }) {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const formRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(formRef.current);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch(`${API_BASE}/api/users/profile/update/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken') || ''
        },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (res.ok) {
        showToast('Profile updated successfully!');
        // Refresh the page after 1.5s to get updated user context in App.jsx
        setTimeout(() => window.location.reload(), 1500);
      } else {
        showToast('Failed to update profile.', 'error');
      }
    } catch (err) {
      showToast('Error updating profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const detectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const form = formRef.current;
        form.latitude.value = pos.coords.latitude.toFixed(6);
        form.longitude.value = pos.coords.longitude.toFixed(6);
      }, () => {
        showToast("Location access denied.", "error");
      });
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#0a0f1e' }}>
      <Sidebar user={user} onLogout={onLogout} />

      <div className="ml-60 flex-1 p-10 flex justify-center">
        {toast && (
          <div className={`fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-xl text-white font-semibold text-sm shadow-2xl animate-slide-in ${toast.type === 'success' ? 'bg-indigo-600' : 'bg-fuchsia-600'}`}>
            <span>{toast.type === 'success' ? '✓' : '✕'}</span>
            <span>{toast.message}</span>
          </div>
        )}

        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 w-[600px] h-fit">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">My Profile</h2>
            <p className="text-gray-500 mb-6 text-sm">Update your base location and contact information.</p>

            <form ref={formRef} onSubmit={handleUpdate} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Username</label>
                  <input type="text" value={user?.username || ''} disabled className="w-full bg-gray-100 border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Role</label>
                  <input type="text" value={(user?.role || '').toUpperCase()} disabled className="w-full bg-gray-100 border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Base Location</label>
                <div className="flex gap-2">
                  <input name="latitude" type="text" placeholder="Latitude" defaultValue={user?.latitude || ''} required readOnly className="w-1/2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm focus:bg-white" />
                  <input name="longitude" type="text" placeholder="Longitude" defaultValue={user?.longitude || ''} required readOnly className="w-1/2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm focus:bg-white" />
                </div>
                <button type="button" onClick={detectLocation} className="mt-2 w-full bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold py-2 rounded-lg text-xs transition border border-blue-200">
                  📍 Detect Current Location
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Phone Number</label>
                <input name="phone" type="text" placeholder="Enter phone number" defaultValue={user?.phone || ''} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white transition" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Full Address</label>
                <textarea name="address" placeholder="Enter physical address" defaultValue={user?.address || ''} rows="3" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white transition"></textarea>
              </div>

              <button type="submit" disabled={loading} className="w-full py-3.5 mt-2 rounded-xl font-bold text-white text-sm transition hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed bg-indigo-600 hover:bg-indigo-700 shadow-sm">
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 w-[600px] h-fit">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-xl font-bold text-gray-900">Drug License Verification</h2>
              {user?.verification_status === 'approved' && (
                <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-bold">VERIFIED</span>
              )}
              {user?.verification_status === 'pending' && (
                <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-bold">PENDING REVIEW</span>
              )}
              {user?.verification_status === 'rejected' && (
                <span className="px-3 py-1 bg-fuchsia-100 text-fuchsia-800 rounded-full text-xs font-bold">REJECTED</span>
              )}
              {(!user?.verification_status || user.verification_status === 'unverified') && (
                <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">UNVERIFIED</span>
              )}
            </div>
            
            {user?.verification_status === 'approved' ? (
              <p className="text-gray-500 mb-6 text-sm">Your license is currently verified! If your license has expired or you need to update it, you can upload a new one below. Our AI will re-verify it automatically.</p>
            ) : (
              <p className="text-gray-500 mb-6 text-sm">Upload your pharmacy or hospital drug license to unlock medicine donations. Our AI will automatically verify it.</p>
            )}

            <form onSubmit={async (e) => {
              e.preventDefault();
              setLoading(true);
              const fileInput = e.target.license_image;
              if (!fileInput.files[0]) {
                showToast('Please select an image first.', 'error');
                setLoading(false);
                return;
              }
              const fd = new FormData();
              fd.append('license_image', fileInput.files[0]);
              
              try {
                const res = await fetch(`${API_BASE}/api/users/license/upload/`, {
                  method: 'POST',
                  headers: {
                    'X-CSRFToken': getCookie('csrftoken') || ''
                  },
                  credentials: 'include',
                  body: fd
                });
                
                if (res.ok) {
                  showToast('License uploaded and AI analyzed successfully!');
                  setTimeout(() => window.location.reload(), 2000);
                } else {
                  const data = await res.json();
                  showToast(data.error || 'Failed to upload license.', 'error');
                }
              } catch (err) {
                showToast('Network error uploading license.', 'error');
              } finally {
                setLoading(false);
              }
            }}>
              <label className="block cursor-pointer mb-4">
                <div className="border-2 border-dashed border-gray-300 hover:border-indigo-400 rounded-lg p-6 text-center transition-colors bg-gray-50 hover:bg-indigo-50">
                  <div className="text-gray-400 text-sm">
                    <div className="text-3xl mb-2">📄</div>
                    Click to browse or drag and drop your image (JPEG / PNG)
                  </div>
                </div>
                <input
                  type="file"
                  name="license_image"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    if(e.target.files[0]) {
                      const div = e.target.previousElementSibling;
                      div.innerHTML = `<div class="text-indigo-600 font-semibold mt-2">✅ ${e.target.files[0].name} selected</div>`;
                    }
                  }}
                />
              </label>

              <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed bg-blue-600 hover:bg-blue-700 shadow-sm">
                {loading ? 'Analyzing with AI...' : 'Upload & Verify License'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
