import { useState, useEffect, useCallback } from 'react';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import { api } from './api.js';
import Sidebar from './components/Sidebar.jsx';
import XPBar from './components/XPBar.jsx';
import Today from './pages/Today.jsx';
import Habits from './pages/Habits.jsx';
import Goals from './pages/Goals.jsx';
import Todos from './pages/Todos.jsx';
import Applications from './pages/Applications.jsx';
import Health from './pages/Health.jsx';
import Money from './pages/Money.jsx';
import News from './pages/News.jsx';
import Internships from './pages/Internships.jsx';

export default function App() {
  const [page, setPage] = useState('today');
  const [user, setUser] = useState(null);

  const loadUser = useCallback(async () => {
    try {
      const u = await api.getUser();
      setUser(u);
    } catch (e) {
      console.error('Failed to load user:', e);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  // Called whenever XP is awarded — refreshes the user state and shows toast
  const handleXP = useCallback((xpData) => {
    if (!xpData) return;
    setUser(xpData); // server returns updated state
    // Toast is usually shown by the caller; this just syncs state
  }, []);

  const pages = {
    today:        <Today        user={user} onXP={handleXP} />,
    habits:       <Habits       onXP={handleXP} />,
    goals:        <Goals        onXP={handleXP} />,
    todos:        <Todos        onXP={handleXP} />,
    applications: <Applications onXP={handleXP} />,
    health:       <Health       onXP={handleXP} />,
    money:        <Money />,
    news:         <News />,
    internships:  <Internships />,
  };

  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 2500,
          style: {
            background: '#fff',
            color: '#2D2D3A',
            fontFamily: 'Nunito, sans-serif',
            fontWeight: 700,
            borderRadius: 14,
            boxShadow: '0 4px 24px rgba(100,80,180,0.14)',
            border: '1.5px solid #EBEBF5',
            fontSize: '0.9rem',
          },
          success: {
            iconTheme: { primary: '#06D6A0', secondary: '#fff' },
          },
        }}
      />

      <div className="app-shell">
        <Sidebar current={page} onNav={setPage} />
        <div className="main-content">
          <XPBar user={user} />
          {pages[page]}
        </div>
      </div>
    </>
  );
}
