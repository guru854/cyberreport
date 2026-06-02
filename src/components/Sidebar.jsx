// ============================================================
// Sidebar.jsx — Global Navigation with Responsive Drawer
// ============================================================
import { useState } from 'react';
import {
  LayoutDashboard, Brain, AlertTriangle, FileText,
  PhoneCall, Shield, ChevronLeft, ChevronRight,
  Menu, X, Activity, Zap, Bell, BarChart2, Layers, Users,
  LogOut, MapPin
} from 'lucide-react';
import { useSystem } from '../context/SystemContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, description: 'Main Command Hub' },
  { id: 'safety_map', label: 'Live Safety Map', icon: MapPin, description: 'Interactive Threat Map' },
  { id: 'state_analytics', label: 'State Analytics', icon: BarChart2, description: 'State Profile Hub' },
  { id: 'sectors', label: 'Special Crime Sectors', icon: Layers, description: 'Specialised Divisions' },
  { id: 'demographics', label: 'Offender Demographics', icon: Users, description: 'Social Factors' },
  { id: 'analytics', label: 'Predictive Analytics', icon: Brain, description: 'AI Engine View' },
  { id: 'report', label: 'Report Incident', icon: AlertTriangle, description: 'Public Portal' },
  { id: 'log', label: 'Live Incident Log', icon: FileText, description: 'Public Ledger' },
  { id: 'resources', label: 'Emergency Resources', icon: PhoneCall, description: 'Contacts & Safety' },
  { id: 'admin', label: 'Admin Portal', icon: Shield, description: 'Officer Dispatch' },
];

export default function Sidebar() {
  const { activeView, setActiveView, sidebarOpen, setSidebarOpen, verificationQueue, incidents } = useSystem();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pendingCount = verificationQueue.filter(r => r.status === 'Pending').length;
  const criticalCount = incidents.filter(i => i.severity === 'Critical' && i.status !== 'Resolved').length;

  const NavContent = ({ collapsed }) => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-slate-800/60 ${collapsed ? 'justify-center' : ''}`}>
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="status-dot status-active absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5" />
        </div>
        {!collapsed && (
          <div>
            <div className="font-bold text-white text-base leading-tight tracking-wide">CyberReport</div>
            <div className="text-cyan-400/70 text-[9px] font-mono tracking-widest uppercase font-semibold">AI Intel Console</div>
          </div>
        )}
      </div>



      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          const badge = item.id === 'admin' ? pendingCount : item.id === 'dashboard' ? criticalCount : 0;

          return (
            <button
              key={item.id}
              onClick={() => { setActiveView(item.id); setMobileOpen(false); }}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative
                ${isActive
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60 border border-transparent'
                }
                ${collapsed ? 'justify-center' : ''}
              `}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
              {!collapsed && (
                <div className="flex-1 min-w-0 text-left">
                  <div className={`text-sm font-semibold truncate ${isActive ? 'text-cyan-300' : ''}`}>{item.label}</div>
                  <div className="text-[10px] text-slate-500 truncate">{item.description}</div>
                </div>
              )}
              {badge > 0 && !collapsed && (
                <span className={`flex-shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full font-mono
                  ${item.id === 'admin' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                  {badge}
                </span>
              )}
              {badge > 0 && collapsed && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Alert count footer */}
      {!collapsed && (
        <div className="p-3 border-t border-slate-800/60">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/5 border border-red-500/10">
            <Bell className="w-4 h-4 text-red-400" />
            <div className="flex-1">
              <div className="text-red-400 text-xs font-semibold">{criticalCount} Critical Alerts</div>
              <div className="text-slate-500 text-[10px]">Require immediate attention</div>
            </div>
          </div>
        </div>
      )}

      {/* Log Out button */}
      <div className="p-2 border-t border-slate-800/60 flex-shrink-0">
        <button
          onClick={() => { setActiveView('home'); setMobileOpen(false); }}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? "Exit Command Center" : undefined}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && (
            <div className="text-left">
              <div className="text-xs font-semibold">Exit Command</div>
              <div className="text-[9px] text-rose-500/60 font-mono">Log Out</div>
            </div>
          )}
        </button>
      </div>

      {/* Collapse toggle (desktop) */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="hidden lg:flex items-center justify-center w-full py-3 border-t border-slate-800/60 text-slate-600 hover:text-slate-400 transition-colors"
      >
        {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`lg:hidden fixed left-0 top-0 bottom-0 w-72 bg-[#030c17] border-r border-slate-800/60 z-50
          transform transition-transform duration-300 ease-in-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="absolute top-4 right-4">
          <button onClick={() => setMobileOpen(false)} className="text-slate-500 hover:text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>
        <NavContent collapsed={false} />
      </aside>

      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col flex-shrink-0 border-r border-slate-800/60 bg-[#030c17]
          transition-all duration-300 ease-in-out
          ${sidebarOpen ? 'w-64' : 'w-16'}`}
      >
        <NavContent collapsed={!sidebarOpen} />
      </aside>
    </>
  );
}
