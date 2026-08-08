import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import StatusBadge from './StatusBadge';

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

export default function ShelterDashboard({ user, onLogout, initialTab = 'dashboard' }) {
  const [inventory, setInventory] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [requestType, setRequestType] = useState('food');
  const [quantity, setQuantity] = useState('');
  const [description, setDescription] = useState('');

  const fetchData = async () => {
    try {
      // Fetch inventory available from NGOs
      const invRes = await fetch(`${API_BASE}/api/donations/shelter/inventory/`, { credentials: 'include' });
      const invData = await invRes.json();
      
      // Sort by distance (if distance_km exists)
      const sortedInventory = invData.sort((a, b) => {
        if (a.distance_km == null) return 1;
        if (b.distance_km == null) return -1;
        return a.distance_km - b.distance_km;
      });
      setInventory(sortedInventory);

      // Fetch open requests made by this shelter
      const reqRes = await fetch(`${API_BASE}/api/donations/shelter/requests/`, { credentials: 'include' });
      const reqData = await reqRes.json();
      setMyRequests(reqData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Polling every 10s
    return () => clearInterval(interval);
  }, []);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    if (!quantity) return;
    try {
      await fetch(`${API_BASE}/api/donations/shelter/requests/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken') || ''
        },
        body: JSON.stringify({
          resource_type: requestType,
          quantity_needed: quantity,
          description: description
        }),
        credentials: 'include'
      });
      setQuantity('');
      setDescription('');
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRequestTransfer = async (id) => {
    try {
      await fetch(`${API_BASE}/api/donations/shelter/transfer/${id}/`, {
        method: 'PUT',
        headers: { 'X-CSRFToken': getCookie('csrftoken') || '' },
        credentials: 'include'
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkReceived = async (id) => {
    try {
      await fetch(`${API_BASE}/api/donations/shelter/received/${id}/`, {
        method: 'PUT',
        headers: { 'X-CSRFToken': getCookie('csrftoken') || '' },
        credentials: 'include'
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex" style={{ background: '#0a0f1e' }}>
      <Sidebar user={user} onLogout={onLogout} />
      <div className="flex-1 flex justify-center items-center text-white">
        <div className="w-10 h-10 border-4 border-t-cyan-500 rounded-full animate-spin"></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background: '#0a0f1e' }}>
      <Sidebar user={user} onLogout={onLogout} />
      
      <div className="ml-60 flex-1 flex flex-col p-8 overflow-y-auto">
        <div className="max-w-6xl w-full mx-auto space-y-8">
          
          <div className="flex justify-between items-end mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {initialTab === 'broadcasts' ? 'My Broadcasts' : 
                 initialTab === 'inventory' ? 'Nearby NGO Inventory' : 'Shelter Dashboard'}
              </h1>
              <p className="text-gray-400 text-sm">
                {initialTab === 'broadcasts' ? 'View your active and fulfilled open requests.' : 
                 initialTab === 'inventory' ? 'Find nearby food and medicine held by NGOs.' : 'Post an open request for resources to nearby NGOs.'}
              </p>
            </div>
          </div>

          {initialTab === 'dashboard' ? (
          <div className="max-w-xl space-y-6">
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 shadow-xl">
              <h2 className="text-lg font-bold text-white mb-4">Post Open Request</h2>
              <form onSubmit={handleCreateRequest} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Resource Type</label>
                  <select
                    value={requestType}
                    onChange={(e) => setRequestType(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="food" className="bg-gray-900 text-white">Food</option>
                    <option value="medicine" className="bg-gray-900 text-white">Medicine</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Quantity Needed</label>
                  <input
                    type="text"
                    placeholder="e.g., 50 meals or 10 boxes"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Details (Optional)</label>
                  <textarea
                    placeholder="Any specific requirements..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <button type="submit" className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-bold transition-colors shadow-lg">
                  Broadcast to NGOs
                </button>
              </form>
            </div>
          </div>
          ) : initialTab === 'inventory' ? (
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 shadow-xl min-h-[600px]">
              <h2 className="text-xl font-bold text-white mb-6">Nearby NGO Inventory</h2>
                
                {inventory.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-400">No food or medicine currently held by NGOs.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {inventory.map(item => (
                      <div key={item.id} className="p-4 bg-gray-900 rounded-xl border border-gray-700 flex flex-col sm:flex-row justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-white">
                              {item.goods_type === 'medicine' ? item.drug_name : item.food_name}
                            </h3>
                            <span className="text-xs px-2 py-1 bg-gray-800 border border-gray-600 text-gray-300 rounded uppercase font-bold">
                              {item.goods_type}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-y-1 gap-x-4 text-sm mb-3">
                            <div>
                              <span className="text-gray-400">NGO:</span> <span className="text-cyan-400 font-semibold">{item.recipient_details?.username || "Unknown"}</span>
                            </div>
                            <div>
                              <span className="text-gray-400">Distance:</span> <span className="text-white">{item.distance_km != null ? `${item.distance_km} km` : 'N/A'}</span>
                            </div>
                            <div>
                              <span className="text-gray-400">Quantity:</span> <span className="text-white">{item.goods_type === 'medicine' ? `${item.quantity_units} units` : `${item.quantity_kg} kg`}</span>
                            </div>
                            {item.freshness_score != null && (
                              <div>
                                <span className="text-gray-400">AI Score:</span> <span className={item.freshness_score > 75 ? 'text-indigo-400' : 'text-amber-400'}>{item.freshness_score}%</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col justify-center items-end min-w-[140px] space-y-2">
                          {item.status === 'delivered' ? (
                            <span className="px-3 py-1.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/50 rounded-lg text-sm font-bold w-full text-center">
                              DELIVERED
                            </span>
                          ) : item.requested_by_shelter === user.id ? (
                            <button 
                              onClick={() => handleMarkReceived(item.id)}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-bold transition-colors shadow-lg w-full"
                            >
                              Mark Received
                            </button>
                          ) : item.requested_by_shelter ? (
                            <span className="px-3 py-1.5 bg-gray-800 text-gray-500 border border-gray-700 rounded-lg text-sm font-bold w-full text-center">
                              REQUESTED BY OTHER
                            </span>
                          ) : (
                            <button 
                              onClick={() => handleRequestTransfer(item.id)}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold transition-colors shadow-lg w-full"
                            >
                              Request Transfer
                            </button>
                          )}
                          
                          {item.requested_by_shelter === user.id && item.status !== 'delivered' && (
                            <div className="text-xs text-amber-400 font-semibold w-full text-center">
                              Awaiting NGO Drop-off
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
          ) : (
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 shadow-xl min-h-[600px]">
              <h2 className="text-xl font-bold text-white mb-6">Broadcast History</h2>
              
              {myRequests.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-400">You haven't made any broadcasts yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {myRequests.map(req => (
                    <div key={req.id} className="p-5 bg-gray-900 rounded-xl border border-gray-700 flex flex-col sm:flex-row justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-white capitalize">
                            {req.quantity_needed} of {req.resource_type}
                          </h3>
                          <span className={`text-xs px-2 py-1 rounded border font-bold ${
                            req.status === 'open' ? 'bg-amber-500/10 border-amber-500/50 text-amber-400' : 
                            'bg-indigo-500/10 border-indigo-500/50 text-indigo-400'
                          }`}>
                            {req.status.toUpperCase()}
                          </span>
                        </div>
                        {req.description && (
                          <p className="text-gray-400 text-sm mb-3">{req.description}</p>
                        )}
                        <div className="text-xs text-gray-500">
                          Broadcasted on: {new Date(req.created_at).toLocaleString()}
                        </div>
                      </div>

                      {req.status === 'fulfilled' && req.fulfilled_by_details && (
                        <div className="min-w-[200px] p-3 bg-gray-800 rounded-lg border border-gray-700">
                          <div className="text-xs text-gray-400 font-semibold mb-1 uppercase">Fulfilled By</div>
                          <div className="text-cyan-400 font-bold">{req.fulfilled_by_details.username}</div>
                          {req.fulfilled_by_details.email && (
                            <div className="text-sm text-gray-300 mt-1">{req.fulfilled_by_details.email}</div>
                          )}
                          {req.fulfilled_by_details.phone && (
                            <div className="text-sm text-gray-300">{req.fulfilled_by_details.phone}</div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
