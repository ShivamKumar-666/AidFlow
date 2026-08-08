import { useEffect } from 'react';
import DonorDashboard from '../components/DonorDashboard';
export default function Home({ user }) {
  useEffect(() => { document.title = 'AidFlow — Donate Food & Medicine'; }, []);
  return <DonorDashboard user={user} />;
}
