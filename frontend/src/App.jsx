import React, { useState } from 'react';
import Landing from './components/Landing';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [user, setUser] = useState(null);

  if (user) {
    if (user.role === 'Admin') {
      return <AdminDashboard user={user} onLogout={() => setUser(null)} />;
    }
    return <Dashboard user={user} onLogout={() => setUser(null)} />;
  }
  
  return <Landing onLogin={(userData) => setUser(userData)} />;
}
