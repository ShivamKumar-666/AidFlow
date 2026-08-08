import { useEffect } from 'react';
import AgentDashboard from '../components/AgentDashboard';
export default function Dashboard() {
  useEffect(() => { document.title = 'AidFlow — Agent Command Center'; }, []);
  return <AgentDashboard />;
}
