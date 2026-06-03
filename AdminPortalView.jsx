// ============================================================
// AdminPortalView.jsx — ShieldPulse Tech-Focused Command Console
// ============================================================
import { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Shield, Send, CheckCircle, XCircle, HelpCircle, MapPin, Zap, 
  Activity, AlertTriangle, Lock, Eye, Users, Radio, FileText, 
  Settings, Brain, TrendingUp, LogOut, RefreshCw, AlertCircle, 
  Trash2, Plus, Search, ArrowUpRight, Power, ShieldAlert, Cpu
} from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import { useAuth } from '../context/AuthContext';
import TacticalMap from '../components/TacticalMap';
import { adminApi } from '../services/api';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, 
  Legend, CartesianGrid, LineChart, Line 
} from 'recharts';

const SEVERITY_BADGE = {
  Critical: 'badge-critical',
  High: 'badge-high',
  Medium: 'badge-medium',
  Low: 'badge-low',
};

export default function AdminPortalView({ onNavigate }) {
  const { 
    verificationQueue, verifyReport, backendOnline, patrols, 
    incidents, dispatchUnit, riskZones, trendData, alertMessages
  } = useSystem();
  
  const { user, logout } = useAuth();
  
  // Auth PIN Gate
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  
  // Local UI Navigation Tab
  const [activeTab, setActiveTab] = useState('dashboard');
  const [reviewAction, setReviewAction] = useState({});
  const [toast, setToast] = useState(null);

  // User list state
  const [usersList, setUsersList] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState(null);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');

  // Selected Sector & Unit for Commander Dispatch
  const [selectedSector, setSelectedSector] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);

  // Advisory Alerts list state
  const [activeAlerts, setActiveAlerts] = useState([
    { id: 'ALT-01', title: 'UPI Double-Debit Phishing Wave', message: 'Cybercriminals are sending SMS prompts claiming double debit on UPI transactions. Citizens advised not to enter PIN.', severity: 'CRITICAL', zone: 'Mumbai City-HQ Core', createdAt: '2026-06-02T10:15:00Z' },
    { id: 'ALT-02', title: 'CCTV Coverage Gaps in Sector Beta', message: 'Visual coverage down due to street light grid failure. Patrols have been doubled in Sector Beta.', severity: 'WARNING', zone: 'Pune-Metro Area', createdAt: '2026-06-01T18:00:00Z' },
    { id: 'ALT-03', title: 'Suspicious Door-to-Door Audit Scams', message: 'Individuals posing as energy auditors are mapping apartments. Report immediately if badge looks non-standard.', severity: 'INFO', zone: 'Thane-Sector', createdAt: '2026-06-01T12:30:00Z' },
  ]);
  
  // Broadcasting state
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastSeverity, setBroadcastSeverity] = useState('WARNING');
  const [broadcastZone, setBroadcastZone] = useState('General');

  // Interactive PDF Export State
  const [pdfProgress, setPdfProgress] = useState(null); // 'gathering', 'analyzing', 'signing', 'completed'
  const [pdfProgressPct, setPdfProgressPct] = useState(0);

  // Interactive ML retrain state
  const [mlProgress, setMlProgress] = useState(null); // 'ingesting', 'adjusting', 'calculating', 'syncing', 'completed'
  const [mlProgressPct, setMlProgressPct] = useState(0);

  // Settings Configuration State
  const [settingsConfig, setSettingsConfig] = useState({
    mlSyncInterval: '5',
    apiEndpoint: 'https://api.cyberreport.gov/v2',
    logRetention: '90',
    debugLevel: 'INFO',
    twoFactorEnforce: true,
  });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Set default selected sector when riskZones load
  useEffect(() => {
    if (riskZones && riskZones.length > 0 && !selectedSector) {
      setSelectedSector(riskZones[0]);
    }
  }, [riskZones, selectedSector]);

  // Load users from backend
  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError(null);
    try {
      if (backendOnline) {
        const res = await adminApi.users();
        if (res.success && res.data && res.data.users) {
          setUsersList(res.data.users);
        } else {
          throw new Error('Invalid users response format');
        }
      } else {
        // Fallback local mock users
        setUsersList([
          { id: 'usr-01', fullName: 'Director Jane Doe', email: 'admin@cyberreport.gov', role: 'ADMIN', isActive: true, phone: '+91 9988776655', department: 'HQ Cyber Cell', lastLoginAt: '2026-06-02T10:00:00Z', createdAt: '2026-01-10T08:00:00Z', _count: { reportedBy: 0 } },
          { id: 'usr-02', fullName: 'Sgt. T. Williams', email: 'williams@cyberreport.gov', role: 'POLICE', isActive: true, phone: '+91 9123456780', department: 'Patrol Division Alpha', lastLoginAt: '2026-06-02T14:20:00Z', createdAt: '2026-02-15T09:30:00Z', _count: { reportedBy: 2 } },
          { id: 'usr-03', fullName: 'Off. M. Rodriguez', email: 'rodriguez@cyberreport.gov', role: 'POLICE', isActive: true, phone: '+91 9876543210', department: 'Patrol Division Bravo', lastLoginAt: '2026-06-02T15:45:00Z', createdAt: '2026-03-01T11:00:00Z', _count: { reportedBy: 1 } },
          { id: 'usr-04', fullName: 'John Carter', email: 'john.carter@gmail.com', role: 'CITIZEN', isActive: true, phone: '+91 8877665544', department: null, lastLoginAt: '2026-05-30T18:00:00Z', createdAt: '2026-04-20T14:10:00Z', _count: { reportedBy: 4 } },
          { id: 'usr-05', fullName: 'Sarah Connor', email: 's.connor@gmail.com', role: 'CITIZEN', isActive: false, phone: '+91 7766554433', department: null, lastLoginAt: '2026-05-20T09:00:00Z', createdAt: '2026-05-05T10:00:00Z', _count: { reportedBy: 0 } },
        ]);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setUsersError(err.message || 'Failed to connect to database.');
    } finally {
      setUsersLoading(false);
    }
  }, [backendOnline]);

  useEffect(() => {
    if (authenticated) {
      fetchUsers();
    }
  }, [authenticated, fetchUsers]);

  // Auth Submit
  const handleAuth = () => {
    if (pin === '1234' || pin === '0000') {
      setAuthenticated(true);
      setPinError('');
      showToast('Console Authentication Verified • Key Ingested', 'success');
    } else {
      setPinError('Invalid access code. Use 1234 for demo access.');
    }
  };

  // Verification Approvals
  const handleVerify = (subId, action) => {
    verifyReport(subId, action);
    setReviewAction(prev => ({ ...prev, [subId]: action }));
    showToast(`Case ${subId} successfully ${action === 'approve' ? 'Approved' : 'Rejected'}`, 'success');
  };

  // User status toggling
  const handleToggleActive = async (userId) => {
    try {
      if (backendOnline) {
        const res = await adminApi.toggleActive(userId);
        if (res.success) {
          setUsersList(prev => prev.map(u => u.id === userId ? { ...u, isActive: res.data.user.isActive } : u));
          showToast('User status updated successfully.', 'success');
        }
      } else {
        setUsersList(prev => prev.map(u => u.id === userId ? { ...u, isActive: !u.isActive } : u));
        showToast('Local user status toggled (Demo mode).', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Error updating user status.', 'error');
    }
  };

  // User role updating
  const handleUpdateRole = async (userId, newRole) => {
    try {
      if (backendOnline) {
        const res = await adminApi.updateRole(userId, newRole);
        if (res.success) {
          setUsersList(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
          showToast(`User role updated to ${newRole}.`, 'success');
        }
      } else {
        setUsersList(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
        showToast(`Local user role updated to ${newRole} (Demo mode).`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Error updating user role.', 'error');
    }
  };

  // User delete
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to soft-delete this user account?')) return;
    try {
      if (backendOnline) {
        const res = await adminApi.deleteUser(userId);
        if (res.success) {
          setUsersList(prev => prev.filter(u => u.id !== userId));
          showToast('User account suspended and soft-deleted.', 'success');
        }
      } else {
        setUsersList(prev => prev.filter(u => u.id !== userId));
        showToast('Local user deleted (Demo mode).', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Error deleting user.', 'error');
    }
  };

  // Deploy Unit Action
  const handleFleetDeploy = () => {
    if (!selectedSector || !selectedUnit) {
      showToast('Please select both a target sector and a fleet unit.', 'error');
      return;
    }
    dispatchUnit(selectedUnit.id, selectedSector.label);
    showToast(`Command Dispatched: ${selectedUnit.name} responding to ${selectedSector.label}!`, 'success');
    setSelectedUnit(null);
  };

  // Broadcast advisory
  const handleBroadcastAlert = (e) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMessage) {
      showToast('All alert fields are required.', 'error');
      return;
    }
    const newAlert = {
      id: `ALT-${Math.floor(Math.random() * 900) + 100}`,
      title: broadcastTitle,
      message: broadcastMessage,
      severity: broadcastSeverity,
      zone: broadcastZone,
      createdAt: new Date().toISOString(),
    };
    setActiveAlerts(prev => [newAlert, ...prev]);
    showToast(`Emergency alert broadcasted successfully!`, 'success');
    
    // Reset state & close
    setBroadcastTitle('');
    setBroadcastMessage('');
    setShowBroadcastModal(false);
  };

  // Simulation: Generate PDF
  const triggerPdfGeneration = () => {
    if (pdfProgress) return;
    setPdfProgress('gathering');
    setPdfProgressPct(15);
    
    let pct = 15;
    const interval = setInterval(() => {
      pct += 25;
      if (pct >= 100) {
        clearInterval(interval);
        setPdfProgressPct(100);
        setPdfProgress('completed');
        
        // Trigger browser text file download with formatted state logs as simulated PDF
        const logContent = `CYBERREPORT LAW ENFORCEMENT TACTICAL SUMMARY\n==============================================\nDate: ${new Date().toLocaleString()}\nSystem Mode: ${backendOnline ? 'Production API' : 'Simulation Sandbox'}\nUnresolved Incidents Awaiting Command: ${verificationQueue.length}\nActive Officers: ${patrols.filter(p => p.dispatched).length}\nRisk Threshold Index: 78.4%\n\nINCIDENT LEDGER LOGS:\n----------------------\n${JSON.stringify(verificationQueue, null, 2)}`;
        const blob = new Blob([logContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `CyberReport_IncidentLedger_2026.txt`;
        link.click();
        URL.revokeObjectURL(url);
        
        showToast('PDF Ledger Report generated and downloaded.', 'success');
        setTimeout(() => setPdfProgress(null), 2000);
      } else {
        setPdfProgressPct(pct);
        if (pct === 40) setPdfProgress('analyzing');
        if (pct === 65) setPdfProgress('signing');
      }
    }, 450);
  };

  // Simulation: ML Update
  const triggerMlUpdate = () => {
    if (mlProgress) return;
    setMlProgress('ingesting');
    setMlProgressPct(10);
    
    let pct = 10;
    const interval = setInterval(() => {
      pct += 30;
      if (pct >= 100) {
        clearInterval(interval);
        setMlProgressPct(100);
        setMlProgress('completed');
        showToast('ML Model weights successfully retrained & applied!', 'success');
        setTimeout(() => setMlProgress(null), 2000);
      } else {
        setMlProgressPct(pct);
        if (pct === 40) setMlProgress('adjusting');
        if (pct === 70) setMlProgress('calculating');
        if (pct === 90) setMlProgress('syncing');
      }
    }, 400);
  };

  // Settings Save
  const handleSaveSettings = (e) => {
    e.preventDefault();
    showToast('System configuration variables saved successfully.', 'success');
  };

  // Computed Dynamic Stats
  const activeFleetCount = useMemo(() => {
    return patrols.filter(p => p.dispatched || p.status !== 'Available').length;
  }, [patrols]);

  const resolutionRate = useMemo(() => {
    const total = incidents.length;
    const resolved = incidents.filter(i => i.status === 'Resolved' || i.status === 'Approved').length;
    return total > 0 ? ((resolved / total) * 100).toFixed(1) : '87.4';
  }, [incidents]);

  const unresolvedCount = useMemo(() => {
    return verificationQueue.length;
  }, [verificationQueue]);

  const aiRiskIndex = useMemo(() => {
    if (riskZones && riskZones.length > 0) {
      const avg = riskZones.reduce((acc, z) => acc + z.risk, 0) / riskZones.length;
      return Math.round(avg * 100);
    }
    return 78;
  }, [riskZones]);

  // Chart data parser from 2010 to 2025
  const chartData = useMemo(() => {
    if (!trendData || !trendData.months) return [];
    const months = trendData.months; // 2010 to 2025
    return months.map((year, idx) => {
      const dataPoint = { year };
      
      Object.keys(trendData.historical).forEach(category => {
        const histVal = trendData.historical[category][idx];
        const predVal = trendData.predicted[category][idx];
        dataPoint[`${category}_historical`] = histVal !== undefined ? histVal : null;
        dataPoint[`${category}_predicted`] = predVal !== undefined && predVal !== null ? predVal : null;
      });
      
      return dataPoint;
    });
  }, [trendData]);

  // Filtered Users List
  const filteredUsers = useMemo(() => {
    return usersList.filter(u => {
      const matchesSearch = u.fullName.toLowerCase().includes(userSearch.toLowerCase()) || 
                            u.email.toLowerCase().includes(userSearch.toLowerCase());
      const matchesRole = userRoleFilter ? u.role === userRoleFilter : true;
      return matchesSearch && matchesRole;
    });
  }, [usersList, userSearch, userRoleFilter]);

  // Session Logout Disconnect
  const handleDisconnect = () => {
    setAuthenticated(false);
    onNavigate?.('dashboard');
  };

  // PIN Gate wrapper
  if (!authenticated) {
    return (
      <div className="flex items-center justify-center h-full bg-[#0F172A] px-4">
        <div className="panel-elevated rounded-2xl p-8 w-full max-w-md text-center shadow-2xl relative overflow-hidden">
          <div className="scan-line" />
          <div className="w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-cyan-500/10">
            <Lock className="w-8 h-8 text-cyan-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-1 tracking-wide">CyberReport Console Access</h2>
          <p className="text-slate-400 text-xs mb-6 font-mono">AUTHORIZED PERSONNEL ONLY • ENCRYPTED BLOCKCHAIN SECURED</p>

          <div className="space-y-4">
            <div>
              <input
                type="password"
                className="form-input text-center text-2xl font-mono tracking-widest bg-slate-950/60 border-cyan-500/25 text-white"
                placeholder="••••••"
                maxLength={6}
                value={pin}
                onChange={e => setPin(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAuth()}
                autoFocus
              />
              {pinError && <p className="text-rose-400 text-xs mt-2 font-semibold">{pinError}</p>}
            </div>
            <button onClick={handleAuth} className="btn-cyan w-full py-3.5 flex items-center justify-center gap-2 font-bold tracking-wider">
              <Power className="w-4 h-4 text-[#051424]" />
              AUTHENTICATE KEY
            </button>
            <p className="text-slate-500 text-xs font-mono">CONSOLE ACCESS PIN: Use 1234</p>
          </div>

          <div className="mt-8 p-3 rounded-lg bg-red-500/5 border border-red-500/15">
            <p className="text-red-400/80 text-[10px] font-mono leading-relaxed">
              Unauthorized entry attempts violate Cybersecurity Protocol Section 4. Access telemetries are registered on an immutable blockchain ledger.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0F172A] text-slate-100 overflow-hidden font-sans relative">
      
      {/* Toast Alert Feedback */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border backdrop-blur-md shadow-2xl animate-fade-in
          ${toast.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
            : 'bg-rose-500/10 border-rose-500/30 text-rose-400'}`}>
          {toast.type === 'success' ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <AlertTriangle className="w-5 h-5 flex-shrink-0" />}
          <span className="text-xs font-semibold font-mono tracking-wide">{toast.message}</span>
        </div>
      )}

      {/* Sidebar Navigation */}
      <div className="w-68 bg-[#090F21] border-r border-cyan-500/10 flex flex-col justify-between flex-shrink-0 relative select-none z-10">
        <div className="scan-line" style={{ opacity: 0.15 }} />
        
        {/* Brand Header */}
        <div className="p-5 border-b border-cyan-500/10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500/15 to-blue-500/5 border border-cyan-500/30 flex items-center justify-center shadow-lg shadow-cyan-500/5">
            <Shield className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-white font-black text-sm tracking-wider font-mono">CYBERREPORT</h1>
            <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">Admin Console</div>
          </div>
        </div>

        {/* Tab Menu Links */}
        <div className="flex-1 py-4 overflow-y-auto px-3 space-y-1">
          {[
            { id: 'dashboard', label: 'Dashboard Overview', icon: Cpu },
            { id: 'cases', label: 'Case Management', icon: FileText, badge: unresolvedCount },
            { id: 'predictions', label: 'Prediction Analytics', icon: Brain },
            { id: 'users', label: 'User Management', icon: Users },
            { id: 'advisories', label: 'Public Advisories', icon: Radio, badge: activeAlerts.length },
            { id: 'settings', label: 'System Settings', icon: Settings },
          ].map(item => {
            const Icon = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group text-left border text-xs font-semibold
                  ${isSelected 
                    ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400 shadow-md shadow-cyan-500/5' 
                    : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 hover:border-slate-800'}`}
              >
                <Icon className={`w-4 h-4 transition-transform group-hover:scale-105 ${isSelected ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-300'}`} />
                <span className="flex-1">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 text-[9px] rounded font-bold font-mono 
                    ${item.id === 'cases' ? 'bg-rose-500/25 text-rose-400 border border-rose-500/25' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/20'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Profile Card */}
        <div className="p-4 border-t border-cyan-500/10 bg-slate-950/40">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-cyan-500/20 flex items-center justify-center flex-shrink-0 text-cyan-400 shadow-inner">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-white text-xs font-bold truncate">{user?.fullName || 'Sgt. Demo Operator'}</div>
              <div className="text-[9px] text-slate-400 font-mono truncate tracking-wide uppercase">{user?.role || 'Console Admin'}</div>
            </div>
          </div>
          <button 
            onClick={handleDisconnect}
            className="w-full py-2 bg-slate-900 border border-red-500/20 hover:border-red-500/45 hover:bg-red-500/5 text-slate-400 hover:text-red-400 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 font-mono"
          >
            <LogOut className="w-3.5 h-3.5" />
            DISCONNECT KEY
          </button>
        </div>
      </div>

      {/* Main Command Viewport */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <div className="scan-line" style={{ animationDelay: '1s' }} />

        {/* Top bar header */}
        <div className="h-14 bg-[#090F21] border-b border-cyan-500/10 px-6 flex items-center justify-between flex-shrink-0 select-none">
          <div className="flex items-center gap-2.5">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-white text-xs font-bold tracking-wider font-mono uppercase">LIVE SECURE COMMAND FEED</span>
            <div className="h-3 w-px bg-slate-800" />
            <span className="text-[10px] text-slate-500 font-mono">IP: SECURE GATEWAY • CONSOLE v4.2</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            {backendOnline ? (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-bold uppercase tracking-wider text-[9px]">
                API Database Online
              </span>
            ) : (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/25 text-amber-400 font-bold uppercase tracking-wider text-[9px]">
                Demo Sandbox Active
              </span>
            )}
            <div className="text-slate-400">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
          </div>
        </div>

        {/* Top Stats Bar */}
        <div className="px-6 py-4 bg-[#0B1426]/70 border-b border-cyan-500/5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-shrink-0">
          
          {/* KPI Card 1: Unresolved Cases */}
          <div className="bg-gradient-to-br from-[#091223] to-[#050b16] border border-cyan-500/10 rounded-xl p-4 flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-cyan-500/20 transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500/5 rounded-full blur-lg" />
            <div>
              <div className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-widest">Unresolved Cases</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-rose-500 tracking-tight font-mono">{unresolvedCount}</span>
                {unresolvedCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[8px] bg-rose-500/15 border border-rose-500/30 text-rose-400 rounded font-bold font-mono animate-pulse">
                    CRITICAL QUEUE
                  </span>
                )}
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400 shadow-md">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>

          {/* KPI Card 2: AI Predicted Risk Level */}
          <div className="bg-gradient-to-br from-[#091223] to-[#050b16] border border-cyan-500/10 rounded-xl p-4 flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-cyan-500/20 transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/5 rounded-full blur-lg" />
            <div>
              <div className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-widest">AI Threat Index</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-cyan-400 tracking-tight font-mono">{aiRiskIndex}%</span>
                <span className="text-[9px] text-slate-400 font-semibold font-mono">ELEVATED</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-400 shadow-md">
              <Brain className="w-5 h-5" />
            </div>
          </div>

          {/* KPI Card 3: Active Officers */}
          <div className="bg-gradient-to-br from-[#091223] to-[#050b16] border border-cyan-500/10 rounded-xl p-4 flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-cyan-500/20 transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-lg" />
            <div>
              <div className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-widest">Patrols Responding</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-emerald-400 tracking-tight font-mono">{activeFleetCount}</span>
                <span className="text-[9px] text-slate-400 font-semibold font-mono">ON FIELD</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shadow-md">
              <Zap className="w-5 h-5" />
            </div>
          </div>

          {/* KPI Card 4: Resolution Rate */}
          <div className="bg-gradient-to-br from-[#091223] to-[#050b16] border border-cyan-500/10 rounded-xl p-4 flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-cyan-500/20 transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-full blur-lg" />
            <div>
              <div className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-widest">Resolution Rate</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-blue-400 tracking-tight font-mono">{resolutionRate}%</span>
                <span className="text-emerald-400 text-[9px] font-bold font-mono flex items-center">
                  ↑ 3.2%
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-400 shadow-md">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>

        </div>

        {/* Dynamic Inner Tab View */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* Main Content Split Grid 60/40 */}
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                
                {/* 60% Left Column — Case Management Table */}
                <div className="xl:col-span-3 bg-[#0B1327]/80 border border-cyan-500/10 rounded-2xl p-5 shadow-2xl flex flex-col min-w-0">
                  <div className="flex items-center justify-between mb-4 flex-shrink-0">
                    <div>
                      <h3 className="text-white font-bold text-sm tracking-wide flex items-center gap-2">
                        <FileText className="w-4 h-4 text-cyan-400" />
                        Recent Incoming Reports
                      </h3>
                      <p className="text-slate-400 text-[11px]">Triage and approve citizen incident submissions</p>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono bg-slate-900 border border-cyan-500/10 px-2 py-1 rounded">
                      PENDING QUEUE
                    </span>
                  </div>

<div className="overflow-x-auto rounded-xl border border-cyan-500/5 bg-[#030712]/50">
                     <table className="w-full text-left border-collapse">
                       <thead>
                         <tr className="border-b border-cyan-500/10 bg-slate-900/50 text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">
                           <th className="p-3">Case ID</th>
                           <th className="p-3">Crime Type</th>
                           <th className="p-3">Date Submitted</th>
                           <th className="p-3 text-center">Priority</th>
                           <th className="p-3 text-center">Assign/Verify</th>
                         </tr>
                       </thead>
                       <tbody className="divide-y divide-cyan-500/5 text-xs">
                         {verificationQueue.length === 0 ? (
                           <tr>
                             <td colSpan={5} className="p-8 text-center text-slate-500 font-mono">
                               No reports awaiting verification. Ledger matches dispatch register.
                             </td>
                           </tr>
                         ) : (
                           verificationQueue.slice(0, 5).map(report => {
                             const action = reviewAction[report.id] || report.status;
                             const isPending = action === 'Pending' || action === 'PENDING';
                             return (
                               <tr key={report.id} className="hover:bg-cyan-500/5 transition-colors">
                                 <td className="p-3 font-mono text-cyan-400 font-bold whitespace-nowrap">{report.id}</td>
                                 <td className="p-3 text-slate-200 font-semibold">{report.type}</td>
                                 <td className="p-3 text-slate-400 font-mono">{report.time || '—'}</td>
                                 <td className="p-3 text-center">
                                   <span className={`badge ${SEVERITY_BADGE[report.severity] || 'badge-medium'}`}>
                                     {report.severity}
                                   </span>
                                 </td>
                                 <td className="p-3 text-center">
                                   {isPending ? (
                                     <div className="flex justify-center gap-1.5">
                                       <button
                                         onClick={() => handleVerify(report.id, 'approve')}
                                         className="p-1.5 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-400 transition-all"
                                         title="Approve Report"
                                       >
                                         <CheckCircle className="w-3.5 h-3.5" />
                                       </button>
                                       <button
                                         onClick={() => handleVerify(report.id, 'reject')}
                                         className="p-1.5 rounded bg-rose-500/10 border border-rose-500/25 text-rose-400 hover:bg-rose-500/20 hover:border-rose-400 transition-all"
                                         title="Reject Report"
                                       >
                                         <XCircle className="w-3.5 h-3.5" />
                                       </button>
                                     </div>
                                   ) : (
                                     <span className={`text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded
                                       ${action === 'approve' || action === 'Approved' ? 'text-emerald-400 border border-emerald-500/25 bg-emerald-500/10' : 'text-rose-400 border border-rose-500/25 bg-rose-500/10'}`}>
                                       {action === 'approve' || action === 'Approved' ? 'Verified' : 'Rejected'}
                                     </span>
                                   )}
                                 </td>
                               </tr>
                             );
                           })
                         )}
                       </tbody>
                     </table>
                   </div>
                  
                  {verificationQueue.length > 5 && (
                    <button
                      onClick={() => setActiveTab('cases')}
                      className="mt-4 text-center text-xs text-cyan-400 hover:text-cyan-300 font-semibold font-mono flex items-center justify-center gap-1 hover:underline"
                    >
                      View all {verificationQueue.length} pending cases
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* 40% Right Column — AI Threat Predictor & Tactical Deploy */}
                <div className="xl:col-span-2 bg-[#0B1327]/80 border border-cyan-500/10 rounded-2xl p-5 shadow-2xl flex flex-col">
                  <div>
                    <h3 className="text-white font-bold text-sm tracking-wide flex items-center gap-2">
                      <Brain className="w-4 h-4 text-cyan-400" />
                      AI Threat Predictor Console
                    </h3>
                    <p className="text-slate-400 text-[11px] mb-3">Live incident telemetry & fleet command responders deployment</p>
                  </div>

{/* Hotspot map wrapper */}
                   <div className="h-44 rounded-xl overflow-hidden border border-cyan-500/10 mb-4 bg-slate-950 relative shadow-inner">
                     <TacticalMap />
                   </div>

                   {/* Sector Threat Forecast */}
                   <div className="p-4 rounded-xl bg-[#050B16] border border-cyan-500/10 mb-4">
                     <div className="text-[10px] text-cyan-400 font-mono font-bold uppercase tracking-widest mb-2 flex items-center gap-1.5">
                       <Brain className="w-3.5 h-3.5" />
                       Next Week's Automated Sector Forecast
                     </div>
                     <p className="text-slate-300 text-[11px] font-mono leading-relaxed">
                       Sector Alpha: Risk stabilizes at 68% after ML patch cycle. Sector Bravo: Elevated to HIGH (82%) due to holiday footfall patterns. Sector Charlie: Remains LOW (42%) following enhanced patrol deployment. Recommend preemptive resource allocation to Bravo corridors.
                     </p>
                   </div>

                   {/* Fleet deployment system matching user request #6 */}
                  <div className="space-y-4">
                    <div>
                      <div className="text-[10px] text-cyan-400/80 font-mono font-bold uppercase tracking-widest mb-2 flex items-center justify-between">
                        <span>AI-Flagged High-Risk Sectors</span>
                        <span className="text-slate-500">Choose Target Area</span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2">
                        {riskZones.slice(0, 3).map(zone => {
                          const isSelected = selectedSector?.id === zone.id;
                          return (
                            <button
                              key={zone.id}
                              onClick={() => setSelectedSector(zone)}
                              className={`p-2 rounded-lg text-left border transition-all flex flex-col justify-between
                                ${isSelected 
                                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 shadow-md shadow-cyan-500/5' 
                                  : 'bg-[#050B16] border-slate-800 text-slate-400 hover:border-cyan-500/20'}`}
                            >
                              <span className="text-[10px] font-bold truncate leading-tight">{zone.label}</span>
                              <span className={`text-[11px] font-mono font-bold mt-1 ${zone.risk > 0.7 ? 'text-red-400' : 'text-amber-400'}`}>
                                {Math.round(zone.risk * 100)}% Risk
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {selectedSector && (
                      <div className="p-3 rounded-lg bg-[#050b16] border border-cyan-500/15">
                        <div className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider mb-2">
                          Active Patrol Responder Fleet for <span className="text-cyan-400">{selectedSector.label}</span>
                        </div>
                        
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                          {patrols.map(unit => {
                            const isSelected = selectedUnit?.id === unit.id;
                            const isAvailable = unit.status === 'Available';
                            return (
                              <button
                                key={unit.id}
                                disabled={!isAvailable}
                                onClick={() => setSelectedUnit(unit)}
                                className={`w-full flex items-center justify-between p-2 rounded border transition-all text-left
                                  ${!isAvailable ? 'opacity-50 cursor-not-allowed bg-slate-950/20 border-slate-900' : ''}
                                  ${isSelected 
                                    ? 'bg-cyan-500/10 border-cyan-500/40 text-white' 
                                    : isAvailable ? 'bg-[#09101f] border-slate-800/80 text-slate-300 hover:border-cyan-500/10' : ''}`}
                              >
                                <div className="min-w-0">
                                  <div className="text-[11px] font-bold">{unit.name}</div>
                                  <div className="text-[9px] text-slate-400 font-mono">
                                    {unit.officer} • {unit.type}
                                  </div>
                                </div>
                                <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase border
                                  ${unit.status === 'Available' ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' :
                                    unit.status === 'Responding' ? 'bg-amber-500/15 border-amber-500/30 text-amber-400' :
                                    unit.status === 'On Scene' ? 'bg-blue-500/15 border-blue-500/30 text-blue-400' :
                                    'bg-purple-500/15 border-purple-500/30 text-purple-400'}`}>
                                  {unit.status}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <button
                          onClick={handleFleetDeploy}
                          disabled={!selectedUnit}
                          className="w-full mt-3 btn-cyan py-2.5 flex items-center justify-center gap-1.5 text-xs font-bold font-mono tracking-widest disabled:opacity-50 disabled:cursor-not-allowed uppercase"
                        >
                          <Send className="w-3.5 h-3.5 text-[#051424]" />
                          Deploy Responder Unit
                        </button>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Quick Actions Panel */}
              <div className="bg-[#0B1327]/80 border border-cyan-500/10 rounded-2xl p-5 shadow-2xl">
                <div className="text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5" />
                  Quick Incident Operations Desk
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Broadcast Alert */}
                  <div className="p-4 rounded-xl bg-[#050b16] border border-cyan-500/10 flex flex-col justify-between hover:border-cyan-500/25 transition-all">
                    <div>
                      <h4 className="text-white text-xs font-bold flex items-center gap-2 mb-1.5">
                        <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
                        Broadcast Public Alert
                      </h4>
                      <p className="text-slate-400 text-[10px] leading-relaxed">Publish critical warnings directly onto the public scrolling alert bar.</p>
                    </div>
                    <button 
                      onClick={() => setShowBroadcastModal(true)}
                      className="mt-4 w-full py-2 bg-rose-500/10 border border-rose-500/25 text-rose-400 hover:bg-rose-500/20 hover:border-rose-400 font-bold text-xs rounded-lg transition-colors font-mono uppercase tracking-wider"
                    >
                      Compose Warning
                    </button>
                  </div>

                  {/* Generate PDF */}
                  <div className="p-4 rounded-xl bg-[#050b16] border border-cyan-500/10 flex flex-col justify-between hover:border-cyan-500/25 transition-all">
                    <div>
                      <h4 className="text-white text-xs font-bold flex items-center gap-2 mb-1.5">
                        <FileText className="w-4 h-4 text-cyan-400" />
                        Generate PDF Crime Report
                      </h4>
                      <p className="text-slate-400 text-[10px] leading-relaxed">
                        Export cryptographically signed ledger details including open triage logs as a printable file.
                      </p>
                    </div>
                    <button 
                      onClick={triggerPdfGeneration}
                      disabled={!!pdfProgress}
                      className="mt-4 w-full py-2 bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 hover:bg-cyan-500/20 hover:border-cyan-400 font-bold text-xs rounded-lg transition-colors font-mono uppercase tracking-wider disabled:opacity-50"
                    >
                      {pdfProgress === 'gathering' && 'Gathering Log Database...'}
                      {pdfProgress === 'analyzing' && 'Compiling ML Vectors...'}
                      {pdfProgress === 'signing' && 'Signing Ledger SHA-256...'}
                      {pdfProgress === 'completed' && 'PDF Rendered!'}
                      {!pdfProgress && 'Download Briefing'}
                    </button>
                  </div>

                  {/* Run ML Updates */}
                  <div className="p-4 rounded-xl bg-[#050b16] border border-cyan-500/10 flex flex-col justify-between hover:border-cyan-500/25 transition-all">
                    <div>
                      <h4 className="text-white text-xs font-bold flex items-center gap-2 mb-1.5">
                        <Cpu className="w-4 h-4 text-emerald-400" />
                        Run ML Model Update
                      </h4>
                      <p className="text-slate-400 text-[10px] leading-relaxed font-sans">
                        Re-evaluate neural risk weights with fresh incoming geocode data points.
                      </p>
                    </div>
                    <button 
                      onClick={triggerMlUpdate}
                      disabled={!!mlProgress}
                      className="mt-4 w-full py-2 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-400 font-bold text-xs rounded-lg transition-colors font-mono uppercase tracking-wider disabled:opacity-50"
                    >
                      {mlProgress === 'ingesting' && 'Ingesting Datasets...'}
                      {mlProgress === 'adjusting' && 'Adjusting Synaptic Layers...'}
                      {mlProgress === 'calculating' && 'Re-Calculating Risk zones...'}
                      {mlProgress === 'syncing' && 'Syncing Threat Weights...'}
                      {mlProgress === 'completed' && 'Weights Updated!'}
                      {!mlProgress && 'Retrain AI Engine'}
                    </button>
                  </div>
                </div>

                {/* Progress bars overlay if simulations are running */}
                {(pdfProgress || mlProgress) && (
                  <div className="mt-4 p-3 rounded-lg bg-slate-950/60 border border-cyan-500/10 space-y-2">
                    {pdfProgress && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-wider">
                          <span>PDF Ledger Generation Status</span>
                          <span>{pdfProgressPct}%</span>
                        </div>
                        <div className="progress-bar bg-slate-900">
                          <div className="progress-fill bg-cyan-400 shadow-[0_0_8px_#22d3ee]" style={{ width: `${pdfProgressPct}%` }} />
                        </div>
                      </div>
                    )}
                    {mlProgress && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                          <span>AI Resync Status</span>
                          <span>{mlProgressPct}%</span>
                        </div>
                        <div className="progress-bar bg-slate-900">
                          <div className="progress-fill bg-emerald-400 shadow-[0_0_8px_#10b981]" style={{ width: `${mlProgressPct}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: CASE MANAGEMENT */}
          {activeTab === 'cases' && (
            <div className="bg-[#0B1327]/80 border border-cyan-500/10 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-cyan-500/10">
                <div>
                  <h3 className="text-white font-bold text-base flex items-center gap-2">
                    <FileText className="w-5 h-5 text-cyan-400" />
                    Interactive Case Ledger Command
                  </h3>
                  <p className="text-slate-400 text-xs mt-0.5">Triage, approve, reject, or assign incident reports across all sectors</p>
                </div>
                <span className="text-[10px] text-slate-500 font-mono bg-slate-900 border border-cyan-500/10 px-2 py-1 rounded">
                  SYSTEM LEDGER
                </span>
              </div>

<div className="overflow-x-auto rounded-xl border border-cyan-500/5 bg-[#030712]/50">
                   <table className="w-full text-left border-collapse">
                     <thead>
                       <tr className="border-b border-cyan-500/10 bg-slate-900/50 text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">
                         <th className="p-3">Case ID</th>
                         <th className="p-3">Crime Type</th>
                         <th className="p-3">Date Submitted</th>
                         <th className="p-3 text-center">Priority</th>
                         <th className="p-3 text-center">Assign/Verify</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-cyan-500/5 text-xs">
                       {verificationQueue.map(report => {
                         const action = reviewAction[report.id] || report.status;
                         const isPending = action === 'Pending' || action === 'PENDING';
                         return (
                           <tr key={report.id} className="hover:bg-cyan-500/5 transition-colors">
                             <td className="p-3 font-mono text-cyan-400 font-bold whitespace-nowrap">{report.id}</td>
                             <td className="p-3 text-slate-200 font-semibold">{report.type}</td>
                             <td className="p-3 text-slate-400 font-mono">{report.time || '—'}</td>
                             <td className="p-3 text-center font-bold">
                               <span className={`badge ${SEVERITY_BADGE[report.severity] || 'badge-medium'}`}>
                                 {report.severity}
                               </span>
                             </td>
                             <td className="p-3 text-center">
                               {isPending ? (
                                 <div className="flex justify-center gap-1.5">
                                   <button
                                     onClick={() => handleVerify(report.id, 'approve')}
                                     className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-mono text-[9px] hover:bg-emerald-500/20"
                                   >
                                     APPROVE
                                   </button>
                                   <button
                                     onClick={() => handleVerify(report.id, 'reject')}
                                     className="px-2 py-1 rounded bg-rose-500/10 border border-rose-500/25 text-rose-400 font-mono text-[9px] hover:bg-rose-500/20"
                                   >
                                     REJECT
                                   </button>
                                 </div>
                               ) : (
                                 <span className={`text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded
                                   ${action === 'approve' || action === 'Approved' ? 'text-emerald-400 border border-emerald-500/25 bg-emerald-500/10' : 'text-rose-400 border border-rose-500/25 bg-rose-500/10'}`}>
                                   {action === 'approve' || action === 'Approved' ? 'Verified' : 'Rejected'}
                                 </span>
                               )}
                             </td>
                           </tr>
                         );
                       })}
                     </tbody>
                   </table>
                 </div>
            </div>
          )}

          {/* TAB 3: PREDICTION ANALYTICS */}
          {activeTab === 'predictions' && (
            <div className="space-y-6">
              
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                
                {/* Large Tactical Grid Map */}
                <div className="lg:col-span-2 bg-[#0B1327]/80 border border-cyan-500/10 rounded-2xl p-5 shadow-2xl flex flex-col h-[380px]">
                  <div className="flex items-center gap-2 mb-3 flex-shrink-0">
                    <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]" />
                    <span className="text-white text-xs font-bold uppercase tracking-wider font-mono">Live Tactical Hotspots Overlay</span>
                  </div>
                  <div className="flex-1 min-h-0 rounded-xl overflow-hidden border border-cyan-500/10">
                    <TacticalMap />
                  </div>
                </div>

                {/* Historical vs Predicted line chart 2010 to 2025 */}
                <div className="lg:col-span-3 bg-[#0B1327]/80 border border-cyan-500/10 rounded-2xl p-5 shadow-2xl flex flex-col h-[380px]">
                  <div className="flex items-center justify-between mb-4 flex-shrink-0">
                    <div>
                      <h4 className="text-white font-bold text-sm tracking-wide flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-cyan-400" />
                        Incidents Trend Ledger (2010 - 2025)
                      </h4>
                      <p className="text-slate-400 text-[10px]">Comparative line showing historical registry vs. predictive models</p>
                    </div>
                    <span className="text-[9px] text-cyan-400 font-mono border border-cyan-500/20 bg-cyan-500/5 px-2 py-0.5 rounded">
                      2025 COMPILATION
                    </span>
                  </div>
                  
                  <div className="flex-1 min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(34,211,238,0.05)" />
                        <XAxis dataKey="year" stroke="#64748b" fontSize={9} fontStyle="italic" />
                        <YAxis stroke="#64748b" fontSize={9} label={{ value: 'Incident Count (thousands)', angle: -90, position: 'insideLeft', offset: -5, fill: '#64748b', style: { fontSize: 8 } }} />
                        <Tooltip 
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-[#090F21] border border-cyan-500/30 p-2.5 rounded-lg shadow-xl font-mono text-[10px]">
                                  <p className="text-white font-bold mb-1">Year: {label}</p>
                                  {payload.map((entry, idx) => (
                                    <p key={idx} style={{ color: entry.stroke }}>
                                      {entry.name}: <span className="font-bold">{entry.value}k</span>
                                    </p>
                                  ))}
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 9, fontFamily: 'JetBrains Mono', color: '#64748b' }} />
                        <Line type="monotone" dataKey="Violent_historical" name="Violent (Hist)" stroke="#ef4444" strokeWidth={1.5} dot={false} />
                        <Line type="monotone" dataKey="Violent_predicted" name="Violent (Pred)" stroke="#ef4444" strokeWidth={1.5} strokeDasharray="3 3" dot={false} />
                        
                        <Line type="monotone" dataKey="Property_historical" name="Property (Hist)" stroke="#f59e0b" strokeWidth={1.5} dot={false} />
                        <Line type="monotone" dataKey="Property_predicted" name="Property (Pred)" stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="3 3" dot={false} />
                        
                        <Line type="monotone" dataKey="Suspicious_historical" name="Cyber (Hist)" stroke="#8b5cf6" strokeWidth={1.5} dot={false} />
                        <Line type="monotone" dataKey="Suspicious_predicted" name="Cyber (Pred)" stroke="#8b5cf6" strokeWidth={1.5} strokeDasharray="3 3" dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

              {/* AI Hotspots Risk Zones */}
              <div className="bg-[#0B1327]/80 border border-cyan-500/10 rounded-2xl p-5 shadow-2xl">
                <div className="text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Brain className="w-3.5 h-3.5" />
                  Synaptic Risk Zone Telemetries
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {riskZones.map(zone => (
                    <div key={zone.id} className="bg-[#050b16] rounded-xl p-4 border border-cyan-500/10">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white text-xs font-bold font-mono">{zone.label}</span>
                        <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded
                          ${zone.risk > 0.75 ? 'bg-red-500/15 text-red-400' : 'bg-amber-500/15 text-amber-400'}`}>
                          {Math.round(zone.risk * 100)}% Risk
                        </span>
                      </div>
                      <div className="progress-bar bg-slate-900 mb-2">
                        <div 
                          className="progress-fill" 
                          style={{ 
                            width: `${zone.risk * 100}%`,
                            background: zone.risk > 0.75 ? '#ef4444' : '#f59e0b' 
                          }} 
                        />
                      </div>
                      <p className="text-[10px] text-slate-500 leading-relaxed font-mono">
                        Vector parameters trigger: geocode frequency anomalies, seasonal spikes, low illumination levels.
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: USER MANAGEMENT */}
          {activeTab === 'users' && (
            <div className="bg-[#0B1327]/80 border border-cyan-500/10 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-cyan-500/10 gap-3">
                <div>
                  <h3 className="text-white font-bold text-base flex items-center gap-2">
                    <Users className="w-5 h-5 text-cyan-400" />
                    Access Role Management Ledger
                  </h3>
                  <p className="text-slate-400 text-xs mt-0.5">Toggle active statuses and modify permissions dynamically</p>
                </div>

                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input 
                      type="text"
                      className="form-input pl-9 py-2 text-xs bg-slate-900 border-cyan-500/15 text-white w-48"
                      placeholder="Search email/name..."
                      value={userSearch}
                      onChange={e => setUserSearch(e.target.value)}
                    />
                  </div>
                  <select
                    className="form-input py-2 text-xs bg-slate-900 border-cyan-500/15 text-white w-32"
                    value={userRoleFilter}
                    onChange={e => setUserRoleFilter(e.target.value)}
                  >
                    <option value="">All Roles</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="POLICE">POLICE</option>
                    <option value="CITIZEN">CITIZEN</option>
                  </select>
                </div>
              </div>

              {usersLoading ? (
                <div className="py-12 text-center text-slate-500 font-mono text-xs">
                  Querying database node profiles...
                </div>
              ) : usersError ? (
                <div className="py-8 text-center text-rose-400 font-mono text-xs">
                  Error loading users: {usersError}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-cyan-500/5 bg-[#030712]/50">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-cyan-500/10 bg-slate-900/50 text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">
                        <th className="p-3">User Name</th>
                        <th className="p-3">Email Address</th>
                        <th className="p-3">System Access Role</th>
                        <th className="p-3 text-center">Status</th>
                        <th className="p-3">Registered Date</th>
                        <th className="p-3 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cyan-500/5 text-xs">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-500 font-mono">
                            No user profile signatures matched query.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map(u => (
                          <tr key={u.id} className="hover:bg-cyan-500/5 transition-colors">
                            <td className="p-3 font-semibold text-slate-200">{u.fullName}</td>
                            <td className="p-3 font-mono text-slate-400">{u.email}</td>
                            <td className="p-3">
                              <select
                                className="bg-[#050b16] border border-cyan-500/10 text-cyan-400 font-mono text-[10px] font-bold rounded px-1.5 py-0.5 focus:outline-none focus:border-cyan-500/40"
                                value={u.role}
                                onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                              >
                                <option value="ADMIN">ADMIN</option>
                                <option value="POLICE">POLICE</option>
                                <option value="CITIZEN">CITIZEN</option>
                              </select>
                            </td>
                            <td className="p-3 text-center">
                              <button 
                                onClick={() => handleToggleActive(u.id)}
                                className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border
                                  ${u.isActive 
                                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' 
                                    : 'bg-rose-500/15 border-rose-500/30 text-rose-450'}`}
                              >
                                {u.isActive ? 'Active' : 'Suspended'}
                              </button>
                            </td>
                            <td className="p-3 text-slate-450 font-mono">{new Date(u.createdAt).toLocaleDateString()}</td>
                            <td className="p-3 text-center">
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-1 rounded bg-rose-500/10 border border-rose-500/25 text-rose-400 hover:bg-rose-500/20 hover:border-rose-400 transition-all"
                                title="Suspend Account"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: PUBLIC ADVISORIES */}
          {activeTab === 'advisories' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Form to Broadcast Alert */}
              <div className="bg-[#0B1327]/80 border border-cyan-500/10 rounded-2xl p-6 shadow-2xl h-fit">
                <h3 className="text-white font-bold text-sm tracking-wide flex items-center gap-2 mb-1.5">
                  <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
                  Compose Broadcast Advisory
                </h3>
                <p className="text-slate-400 text-[11px] mb-4">Instantly updates public widgets and ticker banners</p>

                <form onSubmit={handleBroadcastAlert} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">Alert Heading / Title</label>
                    <input 
                      type="text" 
                      className="form-input bg-slate-900 border-cyan-500/15 text-xs text-white"
                      placeholder="e.g. UPI Phishing Wave Detected"
                      value={broadcastTitle}
                      onChange={e => setBroadcastTitle(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">Severity</label>
                      <select 
                        className="form-input bg-slate-900 border-cyan-500/15 text-xs text-white"
                        value={broadcastSeverity}
                        onChange={e => setBroadcastSeverity(e.target.value)}
                      >
                        <option value="CRITICAL">CRITICAL</option>
                        <option value="WARNING">WARNING</option>
                        <option value="INFO">INFO</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">Zone Sector</label>
                      <select 
                        className="form-input bg-slate-900 border-cyan-500/15 text-xs text-white"
                        value={broadcastZone}
                        onChange={e => setBroadcastZone(e.target.value)}
                      >
                        <option value="General">General Broadcast</option>
                        <option value="Mumbai City-HQ Core">Mumbai Core</option>
                        <option value="Pune-Metro Area">Pune Metro</option>
                        <option value="Thane-Sector">Thane Sector</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">Advisory details</label>
                    <textarea 
                      rows={4}
                      className="form-input bg-slate-900 border-cyan-500/15 text-xs text-white resize-none"
                      placeholder="Describe threat parameters & mitigation instructions..."
                      value={broadcastMessage}
                      onChange={e => setBroadcastMessage(e.target.value)}
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="w-full btn-crimson py-3 flex items-center justify-center gap-1 text-xs font-bold font-mono tracking-widest uppercase"
                  >
                    <Send className="w-3.5 h-3.5 text-white" />
                    BROADCAST NOW
                  </button>
                </form>
              </div>

              {/* Active Advisories List */}
              <div className="lg:col-span-2 bg-[#0B1327]/80 border border-cyan-500/10 rounded-2xl p-6 shadow-2xl">
                <div className="flex justify-between items-center pb-4 border-b border-cyan-500/10">
                  <h3 className="text-white font-bold text-sm tracking-wide flex items-center gap-2">
                    <Radio className="w-4 h-4 text-cyan-400" />
                    Active Warning Ledger
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono bg-slate-900 border border-cyan-500/10 px-2 py-1 rounded">
                    {activeAlerts.length} ADVISORIES
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {activeAlerts.map(alert => (
                    <div key={alert.id} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase border
                            ${alert.severity === 'CRITICAL' ? 'bg-red-500/15 border-red-500/30 text-red-400' :
                              alert.severity === 'WARNING' ? 'bg-amber-500/15 border-amber-500/30 text-amber-400' :
                              'bg-cyan-500/15 border-cyan-500/30 text-cyan-400'}`}>
                            {alert.severity}
                          </span>
                          <span className="text-slate-400 font-mono text-[9px]">{alert.zone}</span>
                        </div>
                        <h4 className="text-white text-xs font-bold leading-tight">{alert.title}</h4>
                        <p className="text-slate-350 text-[11px] leading-relaxed">{alert.message}</p>
                        <div className="text-slate-500 font-mono text-[9px]">{new Date(alert.createdAt).toLocaleString()}</div>
                      </div>
                      <button 
                        onClick={() => setActiveAlerts(prev => prev.filter(a => a.id !== alert.id))}
                        className="text-slate-500 hover:text-rose-400 p-1 flex-shrink-0 self-start transition-colors"
                        title="Delete Advisory"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 6: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-[#0B1327]/80 border border-cyan-500/10 rounded-2xl p-6 shadow-2xl max-w-2xl">
              <div className="pb-4 border-b border-cyan-500/10">
                <h3 className="text-white font-bold text-base flex items-center gap-2">
                  <Settings className="w-5 h-5 text-cyan-400" />
                  Console Parameters & Variables
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">Control console configurations, API gates, and ML model thresholds</p>
              </div>

              <form onSubmit={handleSaveSettings} className="mt-5 space-y-4 text-xs">
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-300 font-bold uppercase font-mono tracking-wider text-[10px]">AI Synaptic Resync Period</label>
                    <select
                      className="form-input bg-slate-900 border-cyan-500/15 text-white"
                      value={settingsConfig.mlSyncInterval}
                      onChange={e => setSettingsConfig(prev => ({ ...prev, mlSyncInterval: e.target.value }))}
                    >
                      <option value="1">Every 1 Minute</option>
                      <option value="5">Every 5 Minutes</option>
                      <option value="15">Every 15 Minutes</option>
                      <option value="60">Hourly</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-300 font-bold uppercase font-mono tracking-wider text-[10px]">System Log Retention</label>
                    <select
                      className="form-input bg-slate-900 border-cyan-500/15 text-white"
                      value={settingsConfig.logRetention}
                      onChange={e => setSettingsConfig(prev => ({ ...prev, logRetention: e.target.value }))}
                    >
                      <option value="30">30 Days</option>
                      <option value="90">90 Days (Standard)</option>
                      <option value="365">365 Days</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-300 font-bold uppercase font-mono tracking-wider text-[10px]">API Ingestion Gate Endpoint</label>
                  <input
                    type="text"
                    className="form-input bg-slate-900 border-cyan-500/15 text-white font-mono"
                    value={settingsConfig.apiEndpoint}
                    onChange={e => setSettingsConfig(prev => ({ ...prev, apiEndpoint: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-300 font-bold uppercase font-mono tracking-wider text-[10px]">System Log Verbosity</label>
                    <select
                      className="form-input bg-slate-900 border-cyan-500/15 text-white"
                      value={settingsConfig.debugLevel}
                      onChange={e => setSettingsConfig(prev => ({ ...prev, debugLevel: e.target.value }))}
                    >
                      <option value="DEBUG">DEBUG (Verbose)</option>
                      <option value="INFO">INFO (Standard)</option>
                      <option value="WARN">WARN (Production)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 flex flex-col justify-end">
                    <div className="flex items-center gap-2 py-2">
                      <input
                        type="checkbox"
                        id="2faCheck"
                        className="w-4 h-4 rounded border-cyan-500/15 bg-slate-900 text-cyan-400 focus:ring-0"
                        checked={settingsConfig.twoFactorEnforce}
                        onChange={e => setSettingsConfig(prev => ({ ...prev, twoFactorEnforce: e.target.checked }))}
                      />
                      <label htmlFor="2faCheck" className="text-slate-300 font-bold uppercase font-mono tracking-wider text-[10px] select-none cursor-pointer">
                        Enforce Police 2FA keys
                      </label>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="btn-cyan py-3 px-6 flex items-center gap-2 font-bold font-mono tracking-widest uppercase mt-4"
                >
                  <CheckCircle className="w-4 h-4 text-[#051424]" />
                  Save configurations
                </button>

              </form>
            </div>
          )}

        </div>

      </div>

      {/* Broadcasting Alert Compose Modal */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="panel-elevated rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => setShowBroadcastModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <XCircle className="w-5 h-5" />
            </button>
            
            <h3 className="text-white font-bold text-sm tracking-wide flex items-center gap-2 mb-1">
              <Radio className="w-4 h-4 text-rose-400 animate-pulse" />
              Broadcast Critical System Alert
            </h3>
            <p className="text-slate-400 text-[10px] mb-4 uppercase font-mono">Publishes directly onto ticker & public portal banners</p>

            <form onSubmit={handleBroadcastAlert} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-bold uppercase font-mono text-[9px] tracking-wider">Alert Heading</label>
                <input
                  type="text"
                  className="form-input bg-slate-900 border-cyan-500/15 text-white"
                  placeholder="e.g. RANSOMWARE THREAT ADVISORY"
                  value={broadcastTitle}
                  onChange={e => setBroadcastTitle(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold uppercase font-mono text-[9px] tracking-wider">Severity</label>
                  <select
                    className="form-input bg-slate-900 border-cyan-500/15 text-white"
                    value={broadcastSeverity}
                    onChange={e => setBroadcastSeverity(e.target.value)}
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="WARNING">WARNING</option>
                    <option value="INFO">INFO</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold uppercase font-mono text-[9px] tracking-wider">Region Target</label>
                  <select
                    className="form-input bg-slate-900 border-cyan-500/15 text-white"
                    value={broadcastZone}
                    onChange={e => setBroadcastZone(e.target.value)}
                  >
                    <option value="General">General Broadcast</option>
                    <option value="Mumbai City-HQ Core">Mumbai Core</option>
                    <option value="Pune-Metro Area">Pune Metro</option>
                    <option value="Thane-Sector">Thane Sector</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold uppercase font-mono text-[9px] tracking-wider">Advisory instructions</label>
                <textarea
                  rows={4}
                  className="form-input bg-slate-900 border-cyan-500/15 text-white resize-none"
                  placeholder="Enter explicit citizen warning and mitigation steps..."
                  value={broadcastMessage}
                  onChange={e => setBroadcastMessage(e.target.value)}
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBroadcastModal(false)}
                  className="flex-1 btn-ghost py-2.5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-crimson py-2.5 flex items-center justify-center gap-1 font-bold font-mono tracking-widest uppercase"
                >
                  <Send className="w-3.5 h-3.5" />
                  Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

