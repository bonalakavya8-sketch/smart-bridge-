import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  Building2, 
  Sparkles, 
  UserCircle2, 
  LogOut, 
  Lock,
  ChevronRight,
  Menu,
  X,
  RefreshCw
} from 'lucide-react';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import LoanManager from './components/LoanManager';
import NegotiationAssistant from './components/NegotiationAssistant';
import ProfileSettings from './components/ProfileSettings';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('debt_recovery_token'));
  const [user, setUser] = useState(null);
  const [loans, setLoans] = useState([]);
  const [history, setHistory] = useState([]);
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [error, setError] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Restore session
  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = localStorage.getItem('debt_recovery_token');
      if (savedToken) {
        try {
          const res = await fetch('/api/auth/me', {
            headers: { 'Authorization': `Bearer ${savedToken}` }
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data);
            setToken(savedToken);
          } else {
            // Token stale
            localStorage.removeItem('debt_recovery_token');
            setToken(null);
          }
        } catch (e) {
          console.error("Session restore failed, local mode fallback", e);
        }
      }
      setAuthChecking(false);
    };

    restoreSession();
  }, []);

  // Fetch Loans & history once authenticated
  useEffect(() => {
    if (token) {
      fetchLoans();
      fetchHistory();
    }
  }, [token]);

  const fetchLoans = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/loans', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLoans(data);
      }
    } catch (e) {
      console.error("Failed to load loans details", e);
    }
  };

  const fetchHistory = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/negotiation/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (e) {
      console.error("Failed to load negotiation logs", e);
    }
  };

  const handleAuthSuccess = (newToken, authenticatedUser) => {
    localStorage.setItem('debt_recovery_token', newToken);
    setToken(newToken);
    setUser(authenticatedUser);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('debt_recovery_token');
    setToken(null);
    setUser(null);
    setLoans([]);
    setHistory([]);
    setActiveTab('dashboard');
  };

  // Loan actions
  const handleAddLoan = async (loanData) => {
    if (!token) return;
    const res = await fetch('/api/loans', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(loanData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to add loan');
    await fetchLoans();
  };

  const handleUpdateLoan = async (loanId, updates) => {
    if (!token) return;
    const res = await fetch(`/api/loans/${loanId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updates)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update loan details');
    await fetchLoans();
  };

  const handleDeleteLoan = async (loanId) => {
    if (!token) return;
    const res = await fetch(`/api/loans/${loanId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete loan');
    await fetchLoans();
  };

  // Profile actions
  const handleUpdateProfile = async (updates) => {
    if (!token) return;
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updates)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update financial profile parameters');
    setUser(data);
    await fetchLoans(); // Refresh EMI metrics after profile updates
  };

  // Log status actions
  const handleUpdateLogStatus = async (logId, status) => {
    if (!token) return;
    const res = await fetch(`/api/negotiation/history/${logId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update log status');
    await fetchHistory();
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <RefreshCw className="h-10 w-10 text-emerald-500 animate-spin mx-auto" />
          <p className="text-slate-500 font-medium text-sm">Resuming secure session...</p>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  // Navigation Items
  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'loans', label: 'Loan Manager', icon: Building2 },
    { id: 'negotiate', label: 'AI Relief Assistant', icon: Sparkles },
    { id: 'profile', label: 'Financial Profile', icon: UserCircle2 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 shrink-0">
        <div className="p-6 border-b border-slate-800 flex items-center space-x-2 text-white">
          <ShieldCheck className="h-8 w-8 text-emerald-500" />
          <span className="font-sans text-lg font-bold tracking-tight">
            Resilient<span className="text-emerald-500 font-semibold">Debt</span>
          </span>
        </div>

        {/* User Badge */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/40 flex items-center space-x-3 text-xs">
          <div className="p-2 bg-slate-800 rounded-full text-slate-300">
            <UserCircle2 className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="truncate flex-1">
            <span className="font-bold text-slate-100 block truncate">{user.name}</span>
            <span className="text-slate-500 truncate block">{user.email}</span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 text-sm font-medium">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-150 cursor-pointer ${
                  active 
                    ? 'bg-emerald-600 text-white shadow' 
                    : 'hover:bg-slate-800 hover:text-slate-100 text-slate-400'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`h-4.5 w-4.5 ${active ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                <ChevronRight className={`h-4 w-4 opacity-50 ${active ? 'block' : 'hidden md:block'}`} />
              </button>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/10">
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80 flex items-center space-x-2 text-xxs text-slate-500 font-semibold">
            <Lock className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>ENCRYPTED SANDBOX</span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-2 hover:bg-slate-800 text-rose-400 hover:text-rose-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER */}
      <header className="md:hidden bg-slate-900 border-b border-slate-800 text-white flex items-center justify-between px-5 py-4 shrink-0">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="h-7 w-7 text-emerald-500" />
          <span className="font-sans text-base font-bold tracking-tight">
            Resilient<span className="text-emerald-500 font-semibold">Debt</span>
          </span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-slate-950/60 flex justify-end">
          <div className="w-64 bg-slate-900 h-full flex flex-col justify-between text-slate-300">
            <div>
              <div className="p-5 border-b border-slate-800 flex justify-between items-center text-white">
                <span className="font-bold text-sm tracking-tight">Recovery Menu</span>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 hover:bg-slate-800 rounded-full"
                >
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              <div className="p-4 border-b border-slate-800 bg-slate-950/20 text-xs">
                <strong className="block text-white truncate">{user.name}</strong>
                <span className="text-slate-500 truncate block">{user.email}</span>
              </div>
              <nav className="p-4 space-y-1.5 text-sm font-medium">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-all cursor-pointer ${
                        active 
                          ? 'bg-emerald-600 text-white font-bold' 
                          : 'hover:bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="p-4 border-t border-slate-800 space-y-4">
              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-slate-800 text-rose-400 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CORE WORKSPACE WINDOW */}
      <main className="flex-1 overflow-y-auto px-4 py-8 md:px-8 max-w-7xl mx-auto w-full">
        {activeTab === 'dashboard' && (
          <Dashboard 
            user={user} 
            loans={loans} 
            onNavigate={(tab) => setActiveTab(tab)} 
          />
        )}
        
        {activeTab === 'loans' && (
          <LoanManager 
            loans={loans}
            onAddLoan={handleAddLoan}
            onUpdateLoan={handleUpdateLoan}
            onDeleteLoan={handleDeleteLoan}
          />
        )}
        
        {activeTab === 'negotiate' && (
          <NegotiationAssistant 
            loans={loans}
            history={history}
            onRefreshHistory={fetchHistory}
            onUpdateLogStatus={handleUpdateLogStatus}
            token={token}
          />
        )}
        
        {activeTab === 'profile' && (
          <ProfileSettings 
            user={user}
            onUpdateProfile={handleUpdateProfile}
          />
        )}
      </main>
    </div>
  );
}
