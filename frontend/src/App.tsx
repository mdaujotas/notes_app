import { useState } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { useAuth } from './hooks/useAuth';
import ActiveNotes from './pages/ActiveNotes';
import ArchivedNotes from './pages/ArchivedNotes';
import AuthModal from './components/AuthModal';
import './App.css';

function App() {
  const { user, logout, loading } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  if (loading) {
    return (
      <div className="app">
        <div className="loading-screen">
          <h2>Loading...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <SpeedInsights />
      <header className="app-header">
        <div className="header-content">
          <h1>📝 Notes App</h1>
          {user && (
            <>
              <div className="user-info">
                Welcome, <strong>{user.firstName} {user.lastName}</strong>
              </div>
              <button onClick={logout} className="logout-button">
                Log Out
              </button>
            </>
          )}
        </div>
        <nav className="app-nav">
          {user && (
            <>
              <NavLink to="/" className="nav-link" end>Active Notes</NavLink>
              <NavLink to="/archived" className="nav-link">Archived Notes</NavLink>
            </>
          )}
        </nav>
      </header>
      
      <main className="app-main">
        {user ? (
          <Routes>
            <Route path="/" element={<ActiveNotes />} />
            <Route path="/archived" element={<ArchivedNotes />} />
          </Routes>
        ) : (
          <div className="welcome-screen">
            <h2>Welcome to Notes App</h2>
            <p>Please login or register to access your notes.</p>
            <button onClick={() => setShowAuthModal(true)} className="welcome-login-button">
              Log In
            </button>
          </div>
        )}
      </main>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
    </div>
  );
}

export default App;
