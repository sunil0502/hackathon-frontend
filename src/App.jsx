import React from 'react';
import HackathonDashboard from './components/HackathonDashboard';

// Drop-in embed: wrap in your own layout/auth provider
export default function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <HackathonDashboard />
    </div>
  );
}

// --- OR embed as a route in an existing React app ---
// import HackathonDashboard from './components/HackathonDashboard';
// <Route path="/market-research" element={<HackathonDashboard />} />