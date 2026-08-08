import { useState, useEffect } from 'react';
import { Activity, ShieldAlert, CheckCircle, Clock, Truck } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

import Sidebar from './Sidebar';

export default function AgentDashboard({ user, onLogout }) {
  const mockDonation = {
    id: "DON-10294",
    goods_type: "medicine",
    drug_name: "Amoxicillin 500mg",
    status: "logistics", // intake, verify, match, logistics, complete
    controlled_substance: false,
    viability_label: 0, // 0=Safe, 1=Marginal, 2=Unsafe
    escalation_count: 1,
    current_ngo: "HealthBridge Foundation",
    decision_trail: [
      {
        agent: "intake",
        decision: "approve",
        reason: "Valid structured data extracted.",
        time: "10:30 AM"
      },
      {
        agent: "medicine_verification",
        decision: "approve",
        reason: "Verification passed. Expiry valid. Viability Safe.",
        time: "10:31 AM"
      },
      {
        agent: "matching",
        decision: "approve",
        reason: "Matched with 3 eligible NGOs within 15km.",
        time: "10:32 AM"
      },
      {
        agent: "logistics",
        decision: "escalate",
        reason: "NGO 'CareFirst' rejected claim. Escalating to 'HealthBridge Foundation'.",
        time: "10:35 AM"
      }
    ]
  };

  const [donation, setDonation] = useState(mockDonation);



  useEffect(() => {
    const fetchLiveRun = async () => {
      try {
        // Will fail gracefully to mock data if endpoint doesn't exist
        const response = await fetch(`${API_BASE}/api/donations/agent-runs/latest/`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.id) {
            setDonation(data);
          }
        }
      } catch (e) {
        console.warn('Failed to fetch live agent run, using mock data.');
      }
    };
    fetchLiveRun();
    const interval = setInterval(fetchLiveRun, 5000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    try {
      const date = new Date(timeStr);
      if (isNaN(date.getTime())) return timeStr;
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return timeStr;
    }
  };

  const getStepStatus = (step) => {
    const steps = ['intake', 'verify', 'match', 'logistics', 'complete'];
    const currentIndex = steps.indexOf(donation.status);
    const stepIndex = steps.indexOf(step);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'pending';
  };

  const getAgentColor = (agent) => {
    switch(agent) {
      case 'intake': return 'bg-blue-100 text-blue-800';
      case 'medicine_verification': 
      case 'food_verification': return 'bg-purple-100 text-purple-800';
      case 'matching': return 'bg-indigo-100 text-indigo-800';
      case 'logistics': return 'bg-amber-100 text-amber-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#0a0f1e' }}>
      <Sidebar user={user} onLogout={onLogout} />

      <div className="ml-60 flex-1 flex flex-col p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto w-full">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Agent Command Center</h1>
              <p className="text-gray-400 mt-2">Live LangGraph Orchestration Monitor</p>
            </div>
            <div className="flex items-center space-x-2 bg-indigo-900/40 px-4 py-2 rounded-lg border border-indigo-800 text-indigo-400">
              <Activity className="w-5 h-5 animate-pulse" />
              <span className="font-semibold">Live System Active</span>
            </div>
          </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Pipeline & Status */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pipeline Visualization */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Orchestration Pipeline: {donation.id}</h2>
            
            <div className="relative">
              {/* Pipeline Line */}
              <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 z-0"></div>
              <div className="absolute top-1/2 left-0 w-3/4 h-1 bg-blue-500 -translate-y-1/2 z-0 transition-all duration-1000"></div>
              
              <div className="relative z-10 flex justify-between">
                {[
                  { id: 'intake', label: 'Intake Agent' },
                  { id: 'verify', label: 'Verification Agent' },
                  { id: 'match', label: 'Matching Agent' },
                  { id: 'logistics', label: 'Logistics Agent' }
                ].map((step) => {
                  const status = getStepStatus(step.id);
                  return (
                    <div key={step.id} className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 ${
                        status === 'completed' ? 'bg-blue-600 border-white text-white' :
                        status === 'active' ? 'bg-white border-blue-500 text-blue-600 shadow-[0_0_0_4px_rgba(59,130,246,0.2)]' :
                        'bg-white border-gray-300 text-gray-400'
                      }`}>
                        {status === 'completed' ? <CheckCircle className="w-5 h-5" /> : 
                         status === 'active' ? <Activity className="w-5 h-5" /> : 
                         <Clock className="w-5 h-5" />}
                      </div>
                      <span className={`mt-3 text-sm font-medium ${status === 'pending' ? 'text-gray-400' : 'text-gray-900'}`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Decision Trail */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Agent Decision Trail</h2>
            <div className="space-y-6">
              {donation.decision_trail.map((trail, index) => (
                <div key={index} className="flex relative">
                  {index !== donation.decision_trail.length - 1 && (
                    <div className="absolute top-8 left-4 bottom-[-24px] w-0.5 bg-gray-200"></div>
                  )}
                  <div className="mr-4 mt-1">
                    <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-white shadow-sm flex items-center justify-center z-10 relative">
                      <CheckCircle className={`w-4 h-4 ${trail.decision === 'approve' ? 'text-indigo-500' : 'text-amber-500'}`} />
                    </div>
                  </div>
                  <div className="flex-1 bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-semibold uppercase ${getAgentColor(trail.agent)}`}>
                        {trail.agent.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-gray-500 font-medium">{formatTime(trail.time || trail.timestamp)}</span>
                    </div>
                    <p className="text-gray-800 text-sm font-medium">{trail.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Donation Context & Logistics */}
        <div className="space-y-6">
          {/* Active Donation Details */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Active Context</h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Item</p>
                <p className="font-medium text-gray-900">{donation.drug_name}</p>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                <span className="text-sm font-medium text-indigo-800">ML Viability Score</span>
                <span className="px-2 py-1 bg-indigo-200 text-indigo-800 rounded text-xs font-bold">SAFE</span>
              </div>

              {donation.controlled_substance && (
                <div className="flex items-start p-3 bg-fuchsia-50 rounded-lg border border-fuchsia-100">
                  <ShieldAlert className="w-5 h-5 text-fuchsia-600 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="text-sm font-bold text-fuchsia-800 block">Controlled Substance Flag</span>
                    <span className="text-xs text-fuchsia-700">Requires certified NGO logistics.</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Logistics Status */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Truck className="w-5 h-5 mr-2 text-amber-500" />
              Logistics Status
            </h2>
            
            <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
              <p className="text-xs text-amber-600 uppercase font-semibold mb-1">Current Claim Offer</p>
              <p className="font-bold text-amber-900 text-lg">{donation.current_ngo}</p>
              <div className="mt-3 flex items-center text-sm text-amber-700">
                <span className="w-2 h-2 rounded-full bg-amber-500 mr-2 animate-ping"></span>
                Awaiting response...
              </div>
            </div>

            <div className="mt-4 flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">Escalations</span>
              <span className="font-bold text-gray-900 bg-gray-100 px-2 py-1 rounded">{donation.escalation_count} / 3</span>
            </div>
          </div>
        </div>
      </div>
      </div>
      </div>
    </div>
  );
}
