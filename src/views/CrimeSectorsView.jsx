import { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import { Shield, ShieldAlert, Cpu, Heart, Home, AlertCircle, CheckCircle } from 'lucide-react';

const SECTOR_METADATA = {
  women: { label: 'Women & Child', icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/20 shadow-pink-500/5' },
  cyber: { label: 'Cyber Crime', icon: Cpu, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20 shadow-cyan-500/5' },
  property: { label: 'Property Crime', icon: Home, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20 shadow-amber-500/5' },
  violent: { label: 'Violent Crime', icon: ShieldAlert, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20 shadow-red-500/5' },
};

export default function CrimeSectorsView() {
  const { stateData } = useSystem();
  const [activeTab, setActiveTab] = useState('women');

  if (!stateData) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 font-mono text-sm">
        Select a state to load sectors...
      </div>
    );
  }

  const sectors = stateData.sectors || {};
  const activeSector = sectors[activeTab] || {};
  const Meta = SECTOR_METADATA[activeTab];
  const Icon = Meta.icon;

  // Extract subcategory values for the active sector to display with progress bars
  const getSubcategories = () => {
    const { total, description, tips, ...subcats } = activeSector;
    return Object.entries(subcats).map(([key, value]) => {
      // camelCase to title case conversion
      const title = key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase());
      const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
      return { title, value, percentage };
    });
  };

  const subcategories = getSubcategories();

  return (
    <div className="flex flex-col h-full overflow-y-auto custom-scrollbar">
      <div className="p-4 space-y-4">
        
        {/* View Header */}
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-400" />
            Specialized Crime Sectors
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">NCRB-aligned sub-classified reports and tactical safety advisory</p>
        </div>

        {/* Tab Headers */}
        <div className="flex gap-2 border border-cyan-500/10 p-1.5 bg-[#030c17]/60 rounded-xl shadow-lg">
          {Object.entries(SECTOR_METADATA).map(([key, meta]) => {
            const TabIcon = meta.icon;
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center justify-center gap-2 flex-1 py-3 px-2 rounded-lg text-xs font-bold transition-all duration-200
                  ${isActive 
                    ? `${meta.bg} ${meta.color} border border-cyan-500/20 shadow-md` 
                    : 'text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/5'
                  }`}
              >
                <TabIcon className="w-4 h-4" />
                <span className="hidden sm:inline">{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <div className={`grid grid-cols-1 lg:grid-cols-5 gap-4`}>
          
          {/* Left Panel: Statistics breakdown */}
          <div className="lg:col-span-3 panel rounded-xl p-5 flex flex-col space-y-4 min-h-[380px] shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon className={`w-5 h-5 ${Meta.color}`} />
                <h2 className="text-white font-semibold text-base">{Meta.label} Summary</h2>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Total Recorded (2024)</div>
                <div className={`text-xl font-black font-mono ${Meta.color}`}>
                  {activeSector.total?.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Description of active sector */}
            <div className="bg-[#030c17]/60 border border-cyan-500/10 p-4 rounded-xl shadow-inner">
              <div className="text-cyan-400/80 text-[10px] font-mono uppercase tracking-wider mb-1.5 flex items-center gap-1.5 font-bold">
                <AlertCircle className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> Sector Description & Intel
              </div>
              <p className="text-slate-200 text-xs leading-relaxed">
                {activeSector.description}
              </p>
            </div>

            {/* Progress Bars for category counts */}
            <div className="space-y-3.5">
              <div className="text-white text-xs font-semibold">Incident Breakdown & Percentage Share</div>
              <div className="space-y-3">
                {subcategories.map((sub, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300 font-medium">{sub.title}</span>
                      <span className="text-slate-400 font-mono font-semibold">
                        {sub.value.toLocaleString()} <span className="text-[10px] text-slate-500">({sub.percentage}%)</span>
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${sub.percentage}%`,
                          background: `linear-gradient(90deg, #0ea5e9, ${Meta.color.includes('pink') ? '#ec4899' : Meta.color.includes('red') ? '#ef4444' : Meta.color.includes('amber') ? '#f59e0b' : '#22d3ee'})`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Panel: Actionable Safety Guidelines & Tips */}
          <div className="lg:col-span-2 panel rounded-xl p-5 flex flex-col space-y-4 min-h-[380px] bg-gradient-to-br from-[#051c33]/30 via-[#030c17]/60 to-[#020b14] shadow-2xl">
            <div>
              <h3 className="text-white font-semibold text-sm">Emergency Protocols & Safety Tips</h3>
              <p className="text-slate-400 text-[10px] mt-0.5 font-mono">Government helplines and proactive protection measures</p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
              {activeSector.tips?.map((tip, i) => (
                <div 
                  key={i} 
                  className="flex gap-3 bg-[#030c17]/60 border border-cyan-500/10 p-3 rounded-lg hover:border-cyan-500/20 transition-colors shadow-inner"
                >
                  <CheckCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${Meta.color}`} />
                  <p className="text-slate-200 text-xs leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>

            {/* Emergency Alert Footer */}
            <div className="bg-red-950/45 border border-red-500/25 p-3.5 rounded-lg flex items-start gap-3">
              <Shield className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-red-400 text-xs font-bold font-mono uppercase tracking-wider">National SOS Hub</div>
                <div className="text-slate-400 text-[10px] mt-0.5 leading-relaxed">
                  For immediate active emergencies, dial <strong className="text-red-400 font-mono">112</strong> nationwide. Response teams will trace coordinates automatically.
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
