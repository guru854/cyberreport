// ============================================================
// LandingPageView.jsx — Premium Cyber-Premium Portal (CyberReport)
// ============================================================
import { useSystem } from '../context/SystemContext';
import { useAuth } from '../context/AuthContext';
import { Shield, AlertCircle, Users, ArrowRight, BarChart3, Database, Globe, Cpu } from 'lucide-react';

export default function LandingPageView() {
  const { setActiveView } = useSystem();
  const { user } = useAuth();

  const handleReportNow = () => {
    setActiveView('report');
  };

  const handleViewInsights = () => {
    setActiveView('dashboard');
  };

  const handleLogin = () => {
    setActiveView('login');
  };

  const handleRegister = () => {
    setActiveView('register');
  };

  return (
    <div className="min-h-screen bg-[#051424] text-slate-100 font-sans relative overflow-x-hidden">
      {/* Background Grid & Volumetric Lights */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[140px] pointer-events-none" />
      
      {/* Neural Node Grid Effect */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="neural-grid" width="100" height="100" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="1" fill="#22d3ee" />
              <line x1="10" y1="10" x2="100" y2="10" stroke="#22d3ee" strokeWidth="0.5" strokeDasharray="5,5" />
              <line x1="10" y1="10" x2="10" y2="100" stroke="#22d3ee" strokeWidth="0.5" strokeDasharray="5,5" />
              <circle cx="60" cy="50" r="1.5" fill="#ef4444" opacity="0.7" />
              <line x1="10" y1="10" x2="60" y2="50" stroke="#22d3ee" strokeWidth="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#neural-grid)" />
        </svg>
      </div>

      {/* Global Header */}
      <header className="sticky top-0 z-50 w-full bg-[#051424]/75 backdrop-blur-md border-b border-cyan-500/10 px-6 py-4 flex items-center justify-between shadow-lg shadow-cyan-500/5">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveView('home')}>
          <div className="w-8.5 h-8.5 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <Shield className="w-4.5 h-4.5 text-[#051424]" />
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">
            CyberReport
          </span>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <button onClick={() => setActiveView('home')} className="text-sm font-semibold text-cyan-400 transition-colors">
            Console Home
          </button>
          <button onClick={handleReportNow} className="text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors">
            Anonymous Report
          </button>
          <button onClick={() => setActiveView('safety_map')} className="text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors">
            Live Safety Map
          </button>
          <button onClick={handleViewInsights} className="text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors">
            Crime Dashboard
          </button>
          <button onClick={() => setActiveView('analytics')} className="text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors">
            AI Analytics
          </button>
          <button onClick={() => setActiveView('resources')} className="text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors">
            Emergency Support
          </button>
        </nav>

        {/* Auth actions */}
        <div className="flex items-center gap-4">
          {user ? (
            <button
              onClick={handleViewInsights}
              className="px-4 py-2 text-xs font-bold text-[#051424] bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-md shadow-cyan-500/20 transition-all"
            >
              Control Panel
            </button>
          ) : (
            <>
              <button
                onClick={handleLogin}
                className="text-sm font-semibold text-slate-300 hover:text-cyan-400 transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={handleRegister}
                className="px-4 py-2 text-xs font-bold text-[#051424] bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-lg shadow-cyan-500/20 transition-all"
              >
                Register
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 pt-16 pb-24 space-y-24">
        
        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center min-h-[500px]">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-400/25 px-4 py-1.5 rounded-full text-xs font-bold text-cyan-400 uppercase tracking-wider shadow-[0_0_15px_rgba(34,211,238,0.1)]">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]"></span>
              AI Threat Intelligence Engine v4.5
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
              Secure. Anonymous. Smart.<br />
              <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500 bg-clip-text text-transparent">
                Fight Cyber Crime with AI.
              </span>
            </h1>
            <p className="text-slate-400 text-base md:text-lg leading-relaxed max-w-2xl">
              Deploying advanced machine learning and geospatial models to detect, report, and forecast digital threats. Submitting encrypted, anonymous incident reports directly to law enforcement hubs.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={handleReportNow}
                className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold px-6 py-3.5 rounded-lg shadow-xl shadow-red-600/30 transition-all transform hover:-translate-y-0.5"
              >
                <AlertCircle className="w-4.5 h-4.5" />
                Report a Crime Now
              </button>
              <button
                onClick={handleViewInsights}
                className="flex items-center gap-2 bg-transparent text-cyan-400 border border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-500/5 font-bold px-6 py-3.5 rounded-lg shadow-lg shadow-cyan-400/5 transition-all transform hover:-translate-y-0.5"
              >
                <BarChart3 className="w-4.5 h-4.5 text-cyan-400" />
                View Crime Insights
              </button>
            </div>
          </div>

          {/* Hero Right Media */}
          <div className="lg:col-span-5 flex justify-center relative">
            <div className="relative w-full max-w-md aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl shadow-cyan-500/5 border border-cyan-400/20 bg-[#020b14] p-2 group hover:scale-[1.01] transition-transform duration-300">
              <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/25 backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                <span className="text-red-400 text-[10px] font-mono font-bold uppercase tracking-wider">Live Intel Feed</span>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#020b14] via-transparent to-transparent z-10 opacity-60" />
              <img
                src="/dashboard_mockup.png"
                alt="CyberReport Intelligence Hub Preview"
                className="w-full h-full object-cover rounded-xl opacity-80 group-hover:opacity-95 transition-opacity"
              />
            </div>
          </div>
        </section>

        {/* Statistics Bar Section */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-gradient-to-br from-[#051a30]/80 to-[#020b14]/90 border border-cyan-500/15 rounded-xl p-6 shadow-xl flex flex-col justify-between group hover:border-cyan-400/30 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl pointer-events-none" />
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-cyan-500/10 border border-cyan-500/20 rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg shadow-cyan-500/10">
                <Shield className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <div className="text-2xl font-black text-white">14,270+</div>
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Cases Solved</div>
              </div>
            </div>
            {/* Glowing progress bar */}
            <div className="mt-5 space-y-1">
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>SOLVED RATE</span>
                <span className="text-cyan-400">89.2%</span>
              </div>
              <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full shadow-[0_0_8px_#22d3ee]" style={{ width: '89.2%' }} />
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-gradient-to-br from-[#051a30]/80 to-[#020b14]/90 border border-cyan-500/15 rounded-xl p-6 shadow-xl flex flex-col justify-between group hover:border-cyan-400/30 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-xl pointer-events-none" />
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg shadow-rose-500/10">
                <AlertCircle className="w-6 h-6 text-rose-400 animate-pulse" />
              </div>
              <div>
                <div className="text-2xl font-black text-white">342</div>
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Active Alerts</div>
              </div>
            </div>
            {/* Glowing progress bar */}
            <div className="mt-5 space-y-1">
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>RESPONSE PRIORITY</span>
                <span className="text-rose-400">CRITICAL</span>
              </div>
              <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-red-500 to-rose-400 h-full rounded-full shadow-[0_0_8px_#f43f5e]" style={{ width: '65%' }} />
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-gradient-to-br from-[#051a30]/80 to-[#020b14]/90 border border-cyan-500/15 rounded-xl p-6 shadow-xl flex flex-col justify-between group hover:border-cyan-400/30 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-full blur-xl pointer-events-none" />
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-teal-500/10 border border-teal-500/20 rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg shadow-teal-500/10">
                <Users className="w-6 h-6 text-teal-400" />
              </div>
              <div>
                <div className="text-2xl font-black text-white">2.4M</div>
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Community Protected</div>
              </div>
            </div>
            {/* Glowing progress bar */}
            <div className="mt-5 space-y-1">
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>COVERAGE ZONE</span>
                <span className="text-teal-400">98.5%</span>
              </div>
              <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full shadow-[0_0_8px_#2dd4bf]" style={{ width: '98.5%' }} />
              </div>
            </div>
          </div>
        </section>

        {/* Intelligence Hub Section */}
        <section className="space-y-10 pt-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-black tracking-tight text-white">Intelligence Hub</h2>
            <p className="text-slate-400 text-sm max-w-xl mx-auto">
              Real-time threat feeds and spatial analytics models powered by the CyberReport AI Core.
            </p>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column - Real-Time Threat Map */}
            <div className="lg:col-span-7 bg-[#051c33]/40 border border-cyan-500/15 rounded-2xl p-6 shadow-2xl flex flex-col justify-between group hover:border-cyan-400/30 transition-all duration-300 backdrop-blur-md">
              <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden mb-6 bg-[#020b14] border border-cyan-500/10">
                <div className="absolute inset-0 bg-cyan-500/5 z-10 pointer-events-none" />
                <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#051424]/85 border border-cyan-500/20 text-cyan-400 text-[10px] font-mono">
                  <Globe className="w-3.5 h-3.5 animate-spin" />
                  MAP-VECTOR_SHIELD_ONLINE
                </div>
                <img
                  src="/threat_vector_map.png"
                  alt="Real-Time Threat Vector Mapping"
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-95 transition-opacity"
                />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"></span>
                  Geospatial Threat Mapping
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Translating real-time database logs and news telemetry alerts into precise hot-spot coordinates, helping agencies deploy tactical patrols in high-risk zones.
                </p>
              </div>
            </div>

            {/* Right Column - Predict & Report Cards */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              
              {/* Card 1 - Predictive Analysis */}
              <div className="bg-[#051c33]/40 border border-cyan-500/15 rounded-2xl p-6 shadow-2xl flex flex-col justify-between h-[230px] relative overflow-hidden group hover:border-cyan-400/30 transition-all duration-300 backdrop-blur-md">
                <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl pointer-events-none" />
                <div className="space-y-3">
                  <div className="w-8 h-8 bg-cyan-500/10 border border-cyan-500/20 rounded-lg flex items-center justify-center shadow-md shadow-cyan-500/10">
                    <Cpu className="w-4.5 h-4.5 text-cyan-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Predictive AI Analysis</h3>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Geospatial risk projection models predicting upcoming vulnerability indexes and crime patterns with up to 89% precision based on state profile dynamics.
                  </p>
                </div>
                
                {/* Confidence Bar */}
                <div className="border-t border-slate-800/80 pt-4 flex items-center justify-between">
                  <div className="text-[10px] font-mono font-bold tracking-wider text-cyan-400">MODEL RECALL ACCURACY: 92%</div>
                  <ArrowRight className="w-4.5 h-4.5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                </div>
              </div>

              {/* Card 2 - Anonymous Reporting */}
              <div className="bg-[#051c33]/40 border border-cyan-500/15 rounded-2xl p-6 shadow-2xl flex flex-col justify-between h-[230px] relative overflow-hidden group cursor-pointer hover:border-cyan-400/30 transition-all duration-300 backdrop-blur-md" onClick={handleReportNow}>
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-center shadow-md shadow-emerald-500/10">
                      <Database className="w-4.5 h-4.5 text-emerald-400" />
                    </div>
                    <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      SECURED END-TO-END
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">Zero-Knowledge Anonymous Reports</h3>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Identity-concealing submission portal protecting citizen safety and reporter integrity. No IP storage, secure hashing.
                  </p>
                </div>

                <div className="border-t border-slate-800/80 pt-4 flex items-center justify-between">
                  <div className="text-[10px] font-mono font-bold tracking-wider text-emerald-400 uppercase">File Incident Report</div>
                  <ArrowRight className="w-4.5 h-4.5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                </div>
              </div>

            </div>
          </div>
        </section>

      </main>

      {/* Global Footer */}
      <footer className="w-full bg-[#020a12] border-t border-cyan-500/10 py-16 px-6 relative z-10 text-slate-400 mt-16">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-cyan-400 to-blue-600 rounded flex items-center justify-center shadow-md shadow-cyan-500/20">
              <Shield className="w-3.5 h-3.5 text-[#020a12]" />
            </div>
            <span className="font-extrabold text-white text-lg tracking-tight">CyberReport</span>
          </div>

          <nav className="flex flex-wrap justify-center gap-8">
            <a onClick={handleViewInsights} className="text-xs font-semibold text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer hover:underline underline-offset-4">Cyber Dashboard</a>
            <a onClick={handleReportNow} className="text-xs font-semibold text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer hover:underline underline-offset-4">Anonymous Channel</a>
            <a onClick={() => setActiveView('resources')} className="text-xs font-semibold text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer hover:underline underline-offset-4">Legal Shield</a>
            <a onClick={handleLogin} className="text-xs font-semibold text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer hover:underline underline-offset-4">Command Login</a>
          </nav>

          <div className="text-xs text-slate-500 font-mono text-center md:text-right">
            © 2026 CyberReport Intelligence Systems. All Rights Reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
