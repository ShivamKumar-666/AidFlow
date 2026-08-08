import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet's default icon path issues with Vite
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Custom Icons
const createIcon = (color) => {
  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
};

const donorIcon = createIcon('blue');
const ngoIcon = createIcon('green');
const highlightNgoIcon = createIcon('red'); // Matched NGO

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';
import Sidebar from './Sidebar';

function MapController({ center }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function MapView({ user, onLogout }) {
  // Use user's profile location as the initial state, fallback to Mumbai if they haven't set one yet
  const initialCenter = user?.latitude && user?.longitude 
    ? [user.latitude, user.longitude] 
    : [19.0760, 72.8777];
  
  const [mapCenter, setMapCenter] = useState(initialCenter); 
  const [radius] = useState(15000); // 15km
  const [donations, setDonations] = useState([]);
  const [ngos, setNgos] = useState([]);

  useEffect(() => {
    // 1. Ask for location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setMapCenter([pos.coords.latitude, pos.coords.longitude]),
        (err) => console.log("Geolocation denied, using default center.", err)
      );
    }

    // 2. Fetch Map Data
    fetch(`${API_BASE}/api/donations/map-data/`, {
      credentials: 'include'
    })
      .then(res => res.json())
      .then(data => {
        if (data.donations) setDonations(data.donations);
        if (data.ngos) setNgos(data.ngos);
      })
      .catch(err => console.error("Error fetching map data:", err));
  }, []);

  return (
    <div className="min-h-screen flex" style={{ background: '#0a0f1e' }}>
      <Sidebar user={user} onLogout={onLogout} />

      <div className="ml-60 flex-1 flex flex-col p-8 overflow-y-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden w-full max-w-5xl mx-auto">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-900">Live Logistics Map</h2>
            <div className="flex space-x-4 text-xs font-medium text-gray-600">
              <span className="flex items-center"><div className="w-3 h-3 bg-blue-500 rounded-full mr-1"></div> Donor</span>
              <span className="flex items-center"><div className="w-3 h-3 bg-indigo-500 rounded-full mr-1"></div> NGO</span>
              <span className="flex items-center"><div className="w-3 h-3 bg-fuchsia-500 rounded-full mr-1"></div> Matched NGO</span>
            </div>
          </div>
          <div className="h-[600px] w-full relative z-0">
            <MapContainer center={mapCenter} zoom={12} scrollWheelZoom={true} className="h-full w-full">
            <MapController center={mapCenter} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Active Donations */}
          {donations.map(donation => (
            <Marker key={donation.id} position={[donation.lat, donation.lng]} icon={donorIcon}>
              <Popup>
                <strong>Active Donation</strong><br />{donation.food_name}<br/>Status: {donation.status}
              </Popup>
            </Marker>
          ))}

          {/* 15km Radius around Center */}
          <Circle center={mapCenter} radius={radius} pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.1 }} />

          {/* NGOs */}
          {ngos.map(ngo => (
            <Marker key={ngo.id} position={[ngo.lat, ngo.lng]} icon={ngo.isMatched ? highlightNgoIcon : ngoIcon}>
              <Popup>
                <strong>{ngo.name}</strong><br />
                {ngo.isMatched && <span className="text-fuchsia-600 font-bold mt-1 block">Currently Offered Claim</span>}
              </Popup>
            </Marker>
          ))}
          </MapContainer>
        </div>
      </div>
      </div>
    </div>
  );
}
