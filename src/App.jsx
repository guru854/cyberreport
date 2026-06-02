// ============================================================
// App.jsx — Root Application with Auth + View Routing
// ============================================================
import { useSystem } from './context/SystemContext';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import AlertTicker from './components/AlertTicker';
import StateSelector from './components/StateSelector';
import DashboardView from './views/DashboardView';
import AnalyticsView from './views/AnalyticsView';
import StateAnalyticsView from './views/StateAnalyticsView';
import CrimeSectorsView from './views/CrimeSectorsView';
import DemographicsView from './views/DemographicsView';
import ReportIncidentView from './views/ReportIncidentView';
import IncidentLogView from './views/IncidentLogView';
import EmergencyResourcesView from './views/EmergencyResourcesView';
import AdminPortalView from './views/AdminPortalView';
import LandingPageView from './views/LandingPageView';
import LoginView from './views/LoginView';
import RegisterView from './views/RegisterView';
import SafetyMapView from './views/SafetyMapView';
import { Shield, LogOut, Bell, User, Camera, Loader2 } from 'lucide-react';
import { useState } from 'react';
import html2canvas from 'html2canvas';

const VIEW_COMPONENTS = {
  dashboard: DashboardView,
  state_analytics: StateAnalyticsView,
  sectors: CrimeSectorsView,
  demographics: DemographicsView,
  analytics: AnalyticsView,
  report: ReportIncidentView,
  log: IncidentLogView,
  resources: EmergencyResourcesView,
  admin: AdminPortalView,
  safety_map: SafetyMapView,
  login: LoginView,
  register: RegisterView,
};

const VIEW_TITLES = {
  dashboard: { title: 'Command Dashboard', subtitle: 'Real-time tactical overview and live incident feed' },
  state_analytics: { title: 'State-Level Analytics', subtitle: 'NCRB-aligned yearly trends, categories, and high-risk districts' },
  sectors: { title: 'Special Crime Sectors', subtitle: 'Detailed breakdowns for Women & Child, Cyber, Property, and Violent crimes' },
  demographics: { title: 'Offender Demographics', subtitle: 'Age distributions, recidivism rates, and socioeconomic correlations' },
  analytics: { title: 'Predictive Analytics', subtitle: 'AI-driven crime forecasting and risk heatmaps' },
  report: { title: 'Report an Incident', subtitle: 'Secure public reporting portal — encrypted & confidential' },
  log: { title: 'Live Incident Log', subtitle: 'Searchable public ledger of all reported incidents' },
  resources: { title: 'Emergency Resources', subtitle: 'Critical contacts and community safety toolkits' },
  admin: { title: 'Admin Portal', subtitle: 'Law enforcement command center — restricted access' },
  safety_map: { title: 'Safety Map', subtitle: 'Live interactive crime heatmap for your area' },
};

// Views accessible without authentication
const PUBLIC_VIEWS = ['landing', 'home', 'login', 'register', 'report', 'log', 'resources', 'safety_map'];
// Views requiring Police or Admin role
const POLICE_VIEWS = ['dashboard', 'admin', 'analytics', 'state_analytics', 'sectors', 'demographics'];

function TopBar({ onNavigate }) {
  const { activeView, stats } = useSystem();
  const { user, isPolice, logout } = useAuth();
  const info = VIEW_TITLES[activeView] || VIEW_TITLES.dashboard;
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  const [capturing, setCapturing] = useState(false);

  const handleCapture = () => {
    setCapturing(true);
    setTimeout(() => {
      // Find the main dashboard container or body
      const element = document.querySelector('main') || document.body;
      const options = {
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#051424',
        scale: 2,
      };

      html2canvas(element, options)
        .then((canvas) => {
          const link = document.createElement('a');
          const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
          link.download = `CyberReport_Snapshot_${timestamp}.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        })
        .catch((err) => {
          console.error('Screenshot capture failed:', err);
        })
        .finally(() => {
          setCapturing(false);
        });
    }, 150);
  };

  const handleLogout = async () => {
    await logout();
    onNavigate?.('landing');
  };

  return (
    <div className="relative z-50 flex items-center justify-between px-5 py-3 border-b border-cyan-500/10 bg-[#051424]/75 backdrop-blur-md flex-shrink-0 shadow-lg shadow-cyan-500/5">
      {/* Title + Selector */}
      <div className="flex items-center gap-6 pl-10 lg:pl-0">
        <div>
          <h1 className="text-white font-bold text-base leading-tight">{info.title}</h1>
          <p className="text-slate-400 text-xs mt-0.5 hidden sm:block">{info.subtitle}</p>
        </div>
        <div className="w-px h-8 bg-slate-800 hidden md:block" />
        <StateSelector />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Quick stats */}
        {isPolice && (
          <div className="hidden xl:flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="status-dot status-critical" />
              <span className="text-slate-400">{stats.todayIncidents} Today</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="status-dot status-active" />
              <span className="text-slate-400">{stats.activePatrols} Patrols</span>
            </div>
          </div>
        )}

        {/* Clock */}
        <div className="text-right hidden sm:block">
          <div className="text-cyan-400 text-sm font-mono font-semibold">{timeStr}</div>
          <div className="text-slate-500 text-[10px] font-mono">{dateStr}</div>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-widest">Live</span>
        </div>

        {/* Capture Screen Button */}
        <button
          onClick={handleCapture}
          disabled={capturing}
          title="Capture Dashboard View"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold hover:bg-cyan-500/20 transition-all disabled:opacity-50"
        >
          {capturing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Camera className="w-3.5 h-3.5" />
          )}
          <span className="hidden md:inline">Capture</span>
        </button>

        {/* User menu */}
        {user ? (
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/60 border border-cyan-500/15">
              <div className="w-6 h-6 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0">
                <User className="w-3 h-3 text-cyan-400" />
              </div>
              <div>
                <div className="text-slate-200 text-xs font-semibold leading-none">{user.fullName.split(' ')[0]}</div>
                <div className="text-slate-500 text-[9px] font-mono uppercase">{user.role}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => onNavigate?.('login')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold hover:bg-cyan-500/20 transition-all animate-pulse"
          >
            <Shield className="w-3.5 h-3.5" />
            Sign In
          </button>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const { activeView, setActiveView } = useSystem();
  const { user, loading, isPolice } = useAuth();

  const handleNavigate = (view) => {
    setActiveView(view);
  };

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#051424]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-cyan-500/30 border-t-cyan-500 animate-spin" />
          <span className="text-cyan-400 text-sm font-mono">Initializing CyberReport Console...</span>
        </div>
      </div>
    );
  }

  // Landing page (no layout)
  if (activeView === 'home' || activeView === 'landing') {
    return <LandingPageView onNavigate={handleNavigate} />;
  }

  // Auth pages (no sidebar layout)
  if (activeView === 'login') {
    return (
      <div className="h-screen bg-[#051424] tactical-grid-sm overflow-auto">
        <LoginView onNavigate={handleNavigate} />
      </div>
    );
  }

  if (activeView === 'register') {
    return (
      <div className="h-screen bg-[#051424] tactical-grid-sm overflow-auto">
        <RegisterView onNavigate={handleNavigate} />
      </div>
    );
  }

  // Redirect to login for police-only views
  if (POLICE_VIEWS.includes(activeView) && !isPolice) {
    return (
      <div className="h-screen bg-[#051424] tactical-grid-sm overflow-auto">
        <div className="flex items-center justify-center h-full">
          <div className="panel-elevated rounded-2xl p-8 max-w-sm w-full text-center animate-fade-in mx-4">
            <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-4 animate-bounce">
              <Shield className="w-7 h-7 text-amber-400" />
            </div>
            <h2 className="text-white font-bold text-lg mb-2">Access Restricted</h2>
            <p className="text-slate-400 text-sm mb-6">
              This section requires Law Enforcement or Admin credentials.
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => handleNavigate('login')}
                className="btn-cyan w-full py-2.5"
              >
                Sign In as Officer
              </button>
              <button
                onClick={() => handleNavigate('report')}
                className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-400 hover:text-slate-200 text-sm transition-colors"
              >
                Report Anonymously Instead
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Full-screen Admin Portal view
  if (activeView === 'admin') {
    const AdminView = VIEW_COMPONENTS.admin;
    return (
      <div className="h-screen bg-[#0F172A] overflow-hidden animate-fade-in">
        <AdminView onNavigate={handleNavigate} />
      </div>
    );
  }

  // Main app layout with sidebar
  const ActiveView = VIEW_COMPONENTS[activeView] || DashboardView;

  return (
    <div className="flex h-screen bg-[#051424] overflow-hidden">
      {/* Sidebar */}
      <Sidebar onNavigate={handleNavigate} />

      {/* Main content area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Alert ticker */}
        <AlertTicker />

        {/* Top bar */}
        <TopBar onNavigate={handleNavigate} />

        {/* View content */}
        <main className="flex-1 overflow-hidden tactical-grid-sm">
          <div className="h-full animate-fade-in">
            <ActiveView onNavigate={handleNavigate} />
          </div>
        </main>
      </div>
    </div>
  );
}
