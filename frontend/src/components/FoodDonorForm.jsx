import { useState } from 'react';
import { Send, MapPin, CheckCircle } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export function getCookie(name) {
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

import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import SuccessModal from './SuccessModal';

export default function FoodDonorForm({ user, onLogout }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    food_name: '',
    food_type: 'Vegetarian',
    quantity_kg: '',
    storage_condition: 'room_temperature',
    container_type: 'closed',
    moisture_type: 'moist',
    cooking_method: 'boiled',
    texture: 'firm',
    smell: 'neutral',
    time_since_cooking_hours: '',
    storage_time_hours: '',
    pickup_address: '',
    goods_type: 'food',
  });

  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setLoading(true);

    const payload = {
      ...formData,
      quantity_kg: parseFloat(formData.quantity_kg) || 0,
      storage_time_hours: parseFloat(formData.storage_time_hours) || 0,
      time_since_cooking_hours: parseFloat(formData.time_since_cooking_hours) || 0,
    };

    try {
      const response = await fetch(`${API_BASE}/api/donations/create/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken') || '',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setIsSuccess(true);
      } else {
        const errData = await response.json();
        const msg = typeof errData === 'object'
          ? Object.entries(errData).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join(' | ')
          : JSON.stringify(errData);
        setSubmitError(msg);
      }
    } catch (error) {
      setSubmitError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#0a0f1e' }}>
      <Sidebar user={user} onLogout={onLogout} />

      <div className="ml-60 flex-1 flex flex-col p-4 overflow-hidden">
        <div className="bg-white rounded-xl shadow p-5 border border-gray-100 max-w-4xl mx-auto w-full">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Food Donation Details</h2>

          {submitError && (
            <div className="mb-3 p-2 bg-fuchsia-50 border border-fuchsia-200 rounded-lg text-xs text-fuchsia-700">{submitError}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700 mb-0.5">
                  Food Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="e.g., Dal Makhani, Rice"
                  value={formData.food_name}
                  onChange={(e) => setFormData({...formData, food_name: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700">Food Type</label>
                <select
                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={formData.food_type}
                  onChange={(e) => setFormData({...formData, food_type: e.target.value})}
                >
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Dairy">Dairy</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Packaged">Packaged</option>
                </select>
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="block text-sm font-medium text-gray-700 mb-0.5">
                  Description (Optional)
                </label>
                <textarea
                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="e.g., Made with organic vegetables"
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                ></textarea>
              </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Quantity (kg)</label>
            <input type="number" required min="0.1" step="0.5"
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., 5.5"
              value={formData.quantity_kg}
              onChange={(e) => setFormData({...formData, quantity_kg: e.target.value})}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Hours Since Preparation</label>
            <input type="number" min="0"
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., 2"
              value={formData.time_since_cooking_hours}
              onChange={(e) => setFormData({...formData, time_since_cooking_hours: e.target.value})}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Hours in Storage</label>
            <input type="number" min="0"
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., 1"
              value={formData.storage_time_hours}
              onChange={(e) => setFormData({...formData, storage_time_hours: e.target.value})}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Storage Condition</label>
            <select
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={formData.storage_condition}
              onChange={(e) => setFormData({...formData, storage_condition: e.target.value})}
            >
              <option value="room_temperature">Room Temperature</option>
              <option value="refrigerated">Refrigerated</option>
              <option value="frozen">Frozen</option>
              <option value="outside">Outside / Open Air</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Container Type</label>
            <select
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={formData.container_type}
              onChange={(e) => setFormData({...formData, container_type: e.target.value})}
            >
              <option value="closed">Closed Container</option>
              <option value="open">Open Container</option>
              <option value="sealed">Sealed / Vacuum Packed</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Smell</label>
            <select
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={formData.smell}
              onChange={(e) => setFormData({...formData, smell: e.target.value})}
            >
              <option value="neutral">Neutral / Normal</option>
              <option value="pleasant">Pleasant</option>
              <option value="sour">Sour</option>
              <option value="fermented">Fermented</option>
              <option value="strong">Strong / Pungent</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700 flex items-center">
            <MapPin className="w-4 h-4 mr-1 text-gray-500" />
            Pickup Address
          </label>
          <div className="flex gap-2">
            <input type="text"
              className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="Full pickup address"
              value={formData.pickup_address}
              onChange={(e) => setFormData({...formData, pickup_address: e.target.value})}
            />
            <button type="button"
              className="px-3 py-1.5 text-sm bg-gray-100 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-200 transition-colors font-medium"
              onClick={() => {
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition((pos) => {
                    const lat = pos.coords.latitude.toFixed(4);
                    const lng = pos.coords.longitude.toFixed(4);
                    setFormData({...formData, pickup_address: `Lat: ${lat}, Lng: ${lng} (Locating...)`});
                    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
                      .then(res => res.json())
                      .then(data => {
                         const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county || "";
                         const state = data.address?.state || "";
                         let locationString = `Lat: ${lat}, Lng: ${lng}`;
                         if (city || state) {
                            locationString += ` - ${city}${city && state ? ', ' : ''}${state}`;
                         }
                         setFormData(prev => ({...prev, pickup_address: locationString}));
                      })
                      .catch(() => {
                         setFormData(prev => ({...prev, pickup_address: `Lat: ${lat}, Lng: ${lng}`}));
                      });
                  });
                }
              }}
            >
              Detect
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" />
          {loading ? 'Submitting...' : 'Submit Food Donation'}
        </button>
      </form>
      {isSuccess && <SuccessModal message="Thank you for contributing. Our verification agents are processing your donation." />}
    </div>
  </div>
</div>
  );
}

