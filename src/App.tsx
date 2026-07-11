import { useState, useEffect } from 'react';
import { dbMock, type User } from './services/dbMock';
import { AuthFlow } from './components/AuthFlow';
import { Dashboard } from './components/Dashboard';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Check current auth status on mount
  useEffect(() => {
    const user = dbMock.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
    setCheckingAuth(false);
  }, []);

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    dbMock.logout();
    setCurrentUser(null);
  };

  if (checkingAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950 text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-teal-500/10 border-t-teal-400 animate-spin" />
          <p className="text-sm font-semibold text-slate-400">Loading Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-teal-500/35 select-none">
      {currentUser ? (
        <Dashboard user={currentUser} onLogout={handleLogout} />
      ) : (
        <AuthFlow onAuthSuccess={handleAuthSuccess} />
      )}
    </div>
  );
}

export default App;
