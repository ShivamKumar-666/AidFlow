import { useState } from 'react';
import FoodDonorForm from './FoodDonorForm';
import MedicineDonorForm from './MedicineDonorForm';
import { Package, Pill } from 'lucide-react';

export default function DonorDashboard({ user }) {
  const [activeTab, setActiveTab] = useState('food');

  // We conditionally show the medicine tab if the user is authorized.
  // The 'user' object is passed in as a prop (simulated from Auth).
  const canDonateMedicine = user?.can_donate_medicine || false;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Donor Dashboard</h1>
        <p className="text-gray-600 mt-2">Make a new donation and track its progress.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveTab('food')}
            className={`flex-1 flex items-center justify-center py-4 text-sm font-medium transition-colors ${
              activeTab === 'food'
                ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-700'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Package className="w-5 h-5 mr-2" />
            Donate Food
          </button>
          
          {canDonateMedicine && (
            <button
              onClick={() => setActiveTab('medicine')}
              className={`flex-1 flex items-center justify-center py-4 text-sm font-medium transition-colors ${
                activeTab === 'medicine'
                  ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-700'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Pill className="w-5 h-5 mr-2" />
              Donate Medicine
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 bg-gray-50 min-h-[400px]">
          {activeTab === 'food' && <FoodDonorForm />}
          {activeTab === 'medicine' && canDonateMedicine && <MedicineDonorForm />}
        </div>
      </div>
    </div>
  );
}
