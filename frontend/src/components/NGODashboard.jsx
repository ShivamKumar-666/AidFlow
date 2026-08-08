import { useState, useEffect } from 'react';
import { Package, Pill, CheckCircle, XCircle, Trash2, Undo2, Users, Archive } from 'lucide-react';
import Sidebar from './Sidebar';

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

export default function NGODashboard({ user, onLogout, initialTab = 'food' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const [donations, setDonations] = useState({ food: [], medicine: [], rejected: [], inventory: [], historyDonations: [] });
  const [requests, setRequests] = useState({ open: [], history: [] });
  const [loading, setLoading] = useState(true);

  const fetchDonations = async () => {
    try {
      const [availableRes, hiddenRes] = await Promise.all([
        fetch(`${API_BASE}/api/donations/list/`, { credentials: 'include' }),
        fetch(`${API_BASE}/api/donations/list/?status=hidden`, { credentials: 'include' })
      ]);
      
      if (availableRes.ok && hiddenRes.ok) {
        const availableData = await availableRes.json();
        const hiddenData = await hiddenRes.json();
        
        const sortByDistance = (a, b) => (a.distance_km || 999999) - (b.distance_km || 999999);
        
        const inventory = availableData.filter(d => d.status === 'claimed').sort(sortByDistance);
        const historyDonations = availableData.filter(d => d.status === 'delivered').sort(sortByDistance);
        const food = availableData.filter(d => d.goods_type === 'food' && d.status !== 'claimed' && d.status !== 'delivered').sort(sortByDistance);
        const medicine = availableData.filter(d => d.goods_type === 'medicine' && d.status !== 'claimed' && d.status !== 'delivered').sort(sortByDistance);
        
        setDonations({ food, medicine, rejected: hiddenData.sort(sortByDistance), inventory, historyDonations });
      }
      
      const reqRes = await fetch(`${API_BASE}/api/donations/shelter/requests/`, { credentials: 'include' });
      if (reqRes.ok) {
        const reqs = await reqRes.json();
        setRequests({
          open: reqs.filter(r => r.status === 'open'),
          history: reqs.filter(r => r.status === 'fulfilled')
        });
      }
    } catch (error) {
      console.error("Failed to fetch donations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
    const interval = setInterval(fetchDonations, 10000);
    return () => clearInterval(interval);
  }, []);

  const updateDonationStatus = async (id, status) => {
    try {
      const response = await fetch(`${API_BASE}/api/donations/update/${id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken') || ''
        },
        credentials: 'include',
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        fetchDonations();
      }
    } catch (error) {
      console.error(`Failed to ${status} donation:`, error);
    }
  };

  const handleFulfillRequest = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/api/donations/shelter/requests/fulfill/${id}/`, {
        method: 'PUT',
        headers: { 'X-CSRFToken': getCookie('csrftoken') || '' },
        credentials: 'include'
      });
      if (response.ok) {
        fetchDonations(); // Refresh the lists
      }
    } catch (error) {
      console.error('Failed to fulfill request:', error);
    }
  };

  const renderSHAP = (donation) => {
    if (!donation.shap_explanation || donation.shap_explanation.length === 0) {
      return <span className="text-gray-500 italic">No explanation available.</span>;
    }
    
    let shap;
    try {
      shap = typeof donation.shap_explanation === 'string' 
        ? JSON.parse(donation.shap_explanation.replace(/'/g, '"')) 
        : donation.shap_explanation;
    } catch (e) {
      console.error("Failed to parse SHAP:", donation.shap_explanation);
      return <span className="text-gray-500 italic">Analysis format error.</span>;
    }
    
    if (Array.isArray(shap)) {
      return (
        <div className="text-gray-700 flex flex-wrap gap-2 mt-1">
          {shap.slice(0, 3).map((item, idx) => {
            if (typeof item === 'object' && item !== null) {
              const label = item.feature || item.name || Object.keys(item)[0];
              const val = item.impact !== undefined ? item.impact : Object.values(item)[0];
              return (
                <span key={idx} className="inline-block px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs border border-indigo-100 font-medium">
                  {label}: {typeof val === 'number' ? val.toFixed(2) : val}
                </span>
              );
            }
            return (
              <span key={idx} className="inline-block px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs border border-gray-200">
                {String(item)}
              </span>
            );
          })}
        </div>
      );
    }
    
    return (
      <div className="text-gray-700 flex flex-wrap gap-2 mt-1">
        {Object.entries(shap || {}).slice(0, 3).map(([key, value]) => (
          <span key={key} className="inline-block px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs border border-indigo-100 font-medium">
            {key}: {typeof value === 'number' ? value.toFixed(2) : String(value)}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#0a0f1e' }}>
      <Sidebar user={user} onLogout={onLogout} />

      <div className="ml-60 flex-1 flex flex-col p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              {initialTab === 'inventory' ? 'My Inventory' : 'Available Donations'}
            </h1>
            <p className="text-gray-400">
              {initialTab === 'inventory' 
                ? 'Manage your claimed donations and prepare them for delivery.' 
                : 'Review, match, and claim incoming donations in your area.'}
            </p>
          </div>

          {/* Tabs - Only show when NOT in inventory or history mode */}
          {!['inventory', 'history'].includes(initialTab) && (
          <div className="flex border-b border-gray-100 bg-gray-50 rounded-t-xl overflow-hidden">
            <button
              onClick={() => setActiveTab('food')}
              className={`flex-1 flex items-center justify-center py-4 text-sm font-medium transition-colors ${
                activeTab === 'food'
                  ? 'bg-white text-indigo-700 border-t-2 border-t-indigo-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Package className="w-5 h-5 mr-2" />
              Food Donations ({donations.food.length})
            </button>
            
            <button
              onClick={() => setActiveTab('medicine')}
              className={`flex-1 flex items-center justify-center py-4 text-sm font-medium transition-colors ${
                activeTab === 'medicine'
                  ? 'bg-white text-indigo-700 border-t-2 border-t-indigo-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Pill className="w-5 h-5 mr-2" />
              Medicine ({donations.medicine.length})
            </button>

            <button
              onClick={() => setActiveTab('rejected')}
              className={`flex-1 flex items-center justify-center py-4 text-sm font-medium transition-colors ${
                activeTab === 'rejected'
                  ? 'bg-white text-fuchsia-700 border-t-2 border-t-fuchsia-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Trash2 className="w-5 h-5 mr-2" />
              Rejected ({donations.rejected.length})
            </button>

            <button
              onClick={() => setActiveTab('requests')}
              className={`flex-1 flex items-center justify-center py-4 text-sm font-medium transition-colors ${
                activeTab === 'requests'
                  ? 'bg-white text-blue-700 border-t-2 border-t-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Users className="w-5 h-5 mr-2" />
              Requests ({requests.open?.length || 0})
            </button>
          </div>
          )}

          {/* Content */}
          <div className="p-6 bg-white min-h-[500px]">
            {initialTab === 'history' ? (
              <div className="space-y-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Delivered Donations</h2>
                  {donations.historyDonations?.length === 0 ? (
                    <p className="text-gray-500 italic">No delivered donations yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {donations.historyDonations.map(donation => (
                        <div key={donation.id} className="bg-gray-50 p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-gray-900 mb-1">
                              {donation.goods_type === 'medicine' ? donation.drug_name : donation.food_name}
                            </h3>
                            <div className="text-sm text-gray-600">
                              <span><strong>Qty:</strong> {donation.goods_type === 'medicine' ? `${donation.quantity_units} units` : `${donation.quantity_kg} kg`}</span>
                              <span className="mx-2">&bull;</span>
                              <span><strong>Donor:</strong> {donation.donor_name}</span>
                            </div>
                          </div>
                          <div className="mt-4 lg:mt-0">
                            <span className="px-4 py-2 rounded-lg text-sm font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                              DELIVERED
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Fulfilled Shelter Requests</h2>
                  {requests.history?.length === 0 ? (
                    <p className="text-gray-500 italic">No fulfilled requests yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {requests.history.map(req => (
                        <div key={req.id} className="bg-gray-50 p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-1">
                              <h3 className="text-lg font-bold text-gray-900">{req.quantity_needed}</h3>
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 uppercase">{req.resource_type}</span>
                            </div>
                            <div className="text-sm text-gray-600">
                              <span><strong>Shelter:</strong> {req.shelter_name}</span>
                            </div>
                          </div>
                          <div className="mt-4 lg:mt-0">
                            <span className="px-4 py-2 rounded-lg text-sm font-bold bg-blue-100 text-blue-800 border border-blue-200">
                              FULFILLED
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
            <div className="space-y-4">
              {activeTab === 'requests' ? (
                <>
                  {requests.open?.map(req => (
                    <div key={req.id} className="bg-white p-5 rounded-xl border border-blue-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">{req.quantity_needed}</h3>
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 uppercase">{req.resource_type}</span>
                        </div>
                        <div className="text-sm text-gray-600 mb-2">
                          <span><strong>Shelter:</strong> {req.shelter_name}</span> &bull; 
                          <span className="ml-2"><strong>Distance:</strong> {req.distance_km != null ? `${req.distance_km} km` : 'N/A'}</span>
                        </div>
                        {req.description && <p className="text-sm text-gray-500 italic">"{req.description}"</p>}
                      </div>
                      <div className="mt-4 lg:mt-0 flex space-x-3 items-center">
                         <button 
                           onClick={() => handleFulfillRequest(req.id)}
                           className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-colors shadow-sm"
                         >
                           Fulfill Request
                         </button>
                      </div>
                    </div>
                  ))}
                  {requests.open?.length === 0 && !loading && (
                    <div className="text-center py-16 flex flex-col items-center">
                      <Users className="w-12 h-12 text-gray-300 mb-4" />
                      <p className="text-gray-500 text-lg">No open shelter requests currently.</p>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {donations[activeTab]?.map(donation => (
                    <div key={donation.id} className={`bg-white p-5 rounded-xl border ${donation.status === 'claimed' ? 'border-indigo-500 bg-indigo-50/30 shadow-md' : 'border-gray-200 shadow-sm hover:shadow-md transition-shadow'} flex flex-col lg:flex-row lg:items-center justify-between`}>
                  
                  <div className="flex-1 mb-4 lg:mb-0">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-bold text-gray-900">
                        {donation.goods_type === 'medicine' ? donation.drug_name : donation.food_name}
                      </h3>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        (donation.freshness_label === '0' || donation.freshness_label === 'fresh') ? 'bg-indigo-100 text-indigo-800' :
                        (donation.freshness_label === '1' || donation.freshness_label === 'moderate') ? 'bg-amber-100 text-amber-800' :
                        'bg-fuchsia-100 text-fuchsia-800'
                      }`}>
                        {donation.freshness_label === '0' ? 'SAFE' : 
                         donation.freshness_label === '1' ? 'MARGINAL' : 
                         donation.freshness_label === '2' ? 'UNSAFE' : 
                         (donation.freshness_label || 'UNKNOWN').toUpperCase()}
                      </span>
                      {donation.status === 'claimed' && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 flex items-center">
                          <CheckCircle className="w-3 h-3 mr-1" /> CLAIMED
                        </span>
                      )}
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-3 flex flex-wrap gap-4">
                      <span><strong>Qty:</strong> {donation.goods_type === 'medicine' ? `${donation.quantity_units} units` : `${donation.quantity_kg} kg`}</span>
                      <span><strong>Distance:</strong> {donation.distance_km ? `${donation.distance_km} km away` : 'Unknown'}</span>
                      <span><strong>Donor:</strong> {donation.donor_name}</span>
                      <span><strong>Posted:</strong> {new Date(donation.created_at).toLocaleTimeString()}</span>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <p className="text-xs text-gray-500 font-semibold uppercase mb-1 flex items-center">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 mr-2"></span>
                        AI Verification Analysis
                      </p>
                      <div className="text-sm">
                        {renderSHAP(donation)}
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-3 lg:space-x-0 lg:flex-col lg:space-y-3 lg:ml-6 lg:w-40 shrink-0">
                    {activeTab === 'rejected' ? (
                      <button onClick={() => updateDonationStatus(donation.id, 'unreject')} className="flex-1 lg:flex-none bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 py-2.5 px-4 rounded-lg font-medium text-sm flex justify-center items-center transition-colors">
                        <Undo2 className="w-4 h-4 mr-2" /> Recover
                      </button>
                    ) : donation.status === 'claimed' ? (
                      <>
                        <div className="flex-1 lg:flex-none bg-indigo-600 text-white py-2.5 px-4 rounded-lg font-medium text-sm flex justify-center items-center shadow-inner cursor-default">
                          <CheckCircle className="w-4 h-4 mr-2" /> Ready for Shelter
                        </div>
                        {donation.requested_by_shelter && (
                          <div className="mt-2 text-xs font-bold text-blue-600 bg-blue-50 py-1.5 px-2 rounded text-center border border-blue-200">
                            Requested by {donation.requested_by_shelter_details?.username}
                          </div>
                        )}
                      </>
                    ) : donation.status === 'delivered' ? (
                      <div className="flex-1 lg:flex-none bg-gray-600 text-white py-2.5 px-4 rounded-lg font-medium text-sm flex justify-center items-center shadow-inner cursor-default">
                        <CheckCircle className="w-4 h-4 mr-2" /> Delivered
                      </div>
                    ) : (
                      <>
                        <button onClick={() => updateDonationStatus(donation.id, 'claimed')} className="flex-1 lg:flex-none bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-lg font-medium text-sm flex justify-center items-center transition-colors shadow-sm hover:shadow">
                          <CheckCircle className="w-4 h-4 mr-2" /> Claim Donation
                        </button>
                        <button onClick={() => updateDonationStatus(donation.id, 'rejected')} className="flex-1 lg:flex-none bg-white hover:bg-fuchsia-50 text-fuchsia-600 border border-fuchsia-200 py-2.5 px-4 rounded-lg font-medium text-sm flex justify-center items-center transition-colors hover:border-fuchsia-300">
                          <XCircle className="w-4 h-4 mr-2" /> Reject
                        </button>
                      </>
                    )}
                  </div>
                  
                </div>
              ))}
              {donations[activeTab]?.length === 0 && !loading && (
                <div className="text-center py-16 flex flex-col items-center">
                  <Package className="w-12 h-12 text-gray-300 mb-4" />
                  <p className="text-gray-500 text-lg">No {activeTab} donations currently available.</p>
                </div>
              )}
              </>
            )}
            </div>
          )}
              {loading && (
                <div className="text-center py-16 text-gray-500">
                  <div className="w-8 h-8 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mx-auto mb-4"></div>
                  Loading donations...
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
