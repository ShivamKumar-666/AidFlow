import { useState } from 'react';
import { Send, MapPin, Camera, AlertCircle, CheckCircle } from 'lucide-react';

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

import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import SuccessModal from './SuccessModal';

export default function MedicineDonorForm({ user, onLogout }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    drug_name: '',
    batch_number: '',
    expiry_date: '',
    quantity_units: '',
    medicine_category: 'analgesic',
    refrigeration_required: false,
    cold_chain_maintained: false,
    packaging_condition: 'intact',
    donation_reason: 'surplus',
    pickup_address: '',
  });

  const [isUploading, setIsUploading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch(`${API_BASE}/api/genai/vision/medicine/`, {
        method: 'POST',
        headers: {
          'X-CSRFToken': getCookie('csrftoken') || ''
        },
        credentials: 'include',
        body: formData,
      });
      const data = await response.json();
      
      if (data.success) {
        setFormData(prev => ({
          ...prev,
          drug_name: data.drug_name || prev.drug_name,
          batch_number: data.batch_number || prev.batch_number,
          expiry_date: data.expiry_date || prev.expiry_date,
          quantity_units: data.estimated_quantity_units || prev.quantity_units,
          medicine_category: data.medicine_category || prev.medicine_category,
          refrigeration_required: data.refrigeration_required !== null ? data.refrigeration_required : prev.refrigeration_required,
          packaging_condition: data.packaging_condition || prev.packaging_condition,
        }));
        alert(`OCR Extraction Successful! Confidence: ${(data.confidence * 100).toFixed(0)}%\nPlease verify the auto-populated fields.`);
      } else {
        alert('OCR Failed: ' + data.error);
      }
    } catch (error) {
      console.error('Error during OCR:', error);
      alert('Error connecting to OCR service.');
    } finally {
      setIsUploading(false);
    }
  };

  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);
    
    const data = {
      ...formData,
      goods_type: 'medicine',
      quantity_units: parseInt(formData.quantity_units, 10) || 0
    };

    try {
      const response = await fetch(`${API_BASE}/api/donations/create/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken') || ''
        },
        credentials: 'include',
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setIsSuccess(true);
      } else {
        const errData = await response.json();
        setSubmitError(JSON.stringify(errData));
      }
    } catch (error) {
      setSubmitError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#0a0f1e' }}>
      <Sidebar user={user} onLogout={onLogout} />

      <div className="ml-60 flex-1 flex flex-col p-6 overflow-y-auto">
        <div className="bg-white rounded-xl shadow p-6 border border-gray-100 max-w-4xl mx-auto w-full">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Bulk Medicine Donation</h2>
              <p className="text-sm text-gray-500 mt-1">For pharmacies, clinics, and organisations</p>
            </div>
            <div className="relative">
              <input 
                type="file" 
                accept="image/*" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleImageUpload}
                disabled={isUploading}
              />
              <div className={`p-2 rounded-lg flex items-center ${isUploading ? 'bg-gray-100 text-gray-500' : 'bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors'}`}>
                <Camera className={`w-4 h-4 mr-2 ${isUploading ? 'animate-pulse' : ''}`} />
                <span className="text-sm font-medium">{isUploading ? 'Scanning...' : 'Scan Batch Info (OCR)'}</span>
              </div>
            </div>
          </div>

      <div className="mb-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200 flex items-start">
        <AlertCircle className="w-5 h-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-yellow-800">
          <strong>Regulatory Notice:</strong> All medicine donations are verified against CPCB and DCGI guidelines. 
          Cold chain status is self-reported, but AidFlow's viability model performs independent checks.
        </p>
      </div>

      {submitError && (
        <div className="mb-4 p-3 bg-fuchsia-50 rounded-lg border border-fuchsia-200 text-fuchsia-800 text-sm">
          {submitError}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Drug Name</label>
            <input
              type="text"
              required
              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Paracetamol 500mg"
              value={formData.drug_name}
              onChange={(e) => setFormData({...formData, drug_name: e.target.value})}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Medicine Category</label>
            <select
              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.medicine_category}
              onChange={(e) => setFormData({...formData, medicine_category: e.target.value})}
            >
              <option value="analgesic">Analgesic / Painkiller</option>
              <option value="antibiotic">Antibiotic</option>
              <option value="vaccine">Vaccine / Biologic</option>
              <option value="insulin">Insulin / Diabetic</option>
              <option value="vitamin">Vitamin / Supplement</option>
              <option value="syrup">Syrup / Liquid</option>
              <option value="ointment">Ointment / Topical</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Batch Number</label>
            <input
              type="text"
              required
              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Batch 10A"
              value={formData.batch_number}
              onChange={(e) => setFormData({...formData, batch_number: e.target.value})}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Expiry Date</label>
            <input
              type="date"
              required
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.expiry_date}
              onChange={(e) => setFormData({...formData, expiry_date: e.target.value})}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Quantity (Units)</label>
            <input
              type="number"
              min="1"
              required
              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="50"
              value={formData.quantity_units}
              onChange={(e) => setFormData({...formData, quantity_units: e.target.value})}
            />
            <p className="text-xs text-gray-500 mt-1">Minimum amounts apply based on category.</p>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Packaging Condition</label>
            <select
              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.packaging_condition}
              onChange={(e) => setFormData({...formData, packaging_condition: e.target.value})}
            >
              <option value="intact">Intact / Factory Sealed</option>
              <option value="slightly_damaged">Box damaged, strips intact</option>
              <option value="unsealed">Unsealed / Loose strips</option>
            </select>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Storage & Logistics</h3>
          <div className="space-y-2">
            <label className="flex items-start">
              <input
                type="checkbox"
                className="mt-1 w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                checked={formData.refrigeration_required}
                onChange={(e) => setFormData({...formData, refrigeration_required: e.target.checked})}
              />
              <span className="ml-2 text-sm text-gray-700">This medicine requires refrigeration (2°C - 8°C)</span>
            </label>

            {formData.refrigeration_required && (
              <label className="flex items-start ml-6">
                <input
                  type="checkbox"
                  className="mt-1 w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  checked={formData.cold_chain_maintained}
                  onChange={(e) => setFormData({...formData, cold_chain_maintained: e.target.checked})}
                />
                <span className="ml-2 text-sm text-gray-700">I confirm the cold chain was strictly maintained during storage</span>
              </label>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700 flex items-center">
            <MapPin className="w-4 h-4 mr-1 text-gray-500" />
            Pharmacy/Clinic Location
          </label>
          <div className="flex">
            <input
              type="text"
              readOnly
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-l-lg text-gray-500"
              value={formData.pickup_address || "Location will be auto-detected"}
            />
            <button
              type="button"
              className="px-4 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg text-gray-700 hover:bg-gray-200 transition-colors font-medium"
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

            <button type="submit" disabled={isSubmitting}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 mt-6"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'Submitting...' : 'Submit Medicine Donation'}
            </button>
      </form>
      {isSuccess && <SuccessModal message="Donation Submitted Successfully! Our verification agents are processing your batch." />}
        </div>
      </div>
    </div>
  );
}
