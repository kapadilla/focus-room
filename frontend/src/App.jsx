import { useState, useEffect } from 'react';
import LoginPage from './pages/login/login-page.jsx';
import DashboardPage from './pages/dashboard/dashboard-page.jsx';
import RoomPage from './pages/room/room-page.jsx';
import StatsPage from './pages/stats/stats-page.jsx';

const getPath = () => window.location.pathname;

const navigate = (path) => {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new Event('popstate'));
};

const App = () => {
  const [path, setPath] = useState(getPath());
  const [user, setUser] = useState(() => {
    const stored = sessionStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    const handleNavigate = () => setPath(getPath());
    window.addEventListener('popstate', handleNavigate);
    return () => window.removeEventListener('popstate', handleNavigate);
  }, []);

  const handleLogin = (userData) => {
    sessionStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    navigate('/dashboard');
  };

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (path === '/dashboard') {
    return <DashboardPage user={user} onLogout={handleLogout} onNavigate={navigate} />;
  }

  if (path.startsWith('/room/')) {
    const roomId = path.split('/room/')[1];
    return <RoomPage user={user} roomId={roomId} onNavigate={navigate} />;
  }

  if (path === '/stats') {
    return <StatsPage user={user} onNavigate={navigate} />;
  }

  return <DashboardPage user={user} onLogout={handleLogout} onNavigate={navigate} />;
};

export { navigate };
export default App;