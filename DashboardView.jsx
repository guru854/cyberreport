// ============================================================
// DashboardView.jsx — Main Command Hub
// ============================================================
import { useState } from 'react';
import { Activity, Shield, AlertTriangle, Cpu, Clock, MapPin, ChevronRight } from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import TacticalMap from '../components/TacticalMap';
import KPICard from '../components/KPICard';
import { SlidePanel } from '../components/Modal';

const TYPE_FILTERS = ['All', 'Violent', 'Property', 'Traffic', 'Suspicious Activity'];

const SEVERITY_COLORS = {
  Critical: 'badge-critical',
  High: 'badge-high',
  Medium: 'badge-medium',
  Low: 'badge-low',
};
const STATUS_COLORS = {
  'Dispatch Sent': 'text-emerald-400',
  'Under Investigation': 'text-amber-400',
  'Resolved': 'text-slate-500',
};

export default function DashboardView() {
  const { incidents, stats, selectedIncident, setSelectedIncident } = useSystem();
  const [activeFilter, setActiveFilter] = useState('All');

  const filteredIncidents = incidents.filter(inc =>
    activeFilter === 'All' || inc.type === activeFilter
  );

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-4 flex-shrink-0">
        <KPICard
          title="Total Incidents Today"
          value={stats.todayIncidents}
          icon={AlertTriangle}
          color="red"
          delta={12}
          deltaLabel="vs. yesterday (6)"
          description="All reported incidents in last 24h"
        />
        <KPICard
          title="Active Patrol Units"
          value={stats.activePatrols}
          icon={Shield}
          color="emerald"
          delta={-8}
          deltaLabel="2 units recalled, 1 added"
          description="Currently deployed in field"
        />
        <KPICard
          title="High-Risk Zones Flagged"
          value={stats.highRiskZones}
          icon={Activity}
          color="amber"
          delta={25}
          deltaLabel="AI engine updated 14:00"
          description="Zones with >70% risk score"
        />
        <KPICard
          title="AI Prediction Accuracy"
          value={stats.predictionAccuracy}
          unit="%"
          icon={Cpu}
          color="blue"
          delta={-0.3}
          deltaLabel="Rolling 90-day model average"
          description="ShieldPulse ML Engine v4.2"
        />
      </div>

      {/* Main workspace */}
      <div className="flex flex-1 gap-3 px-4 pb-4 min-h-0">
        {/* Left: Map */}
        <div className="flex-1 panel rounded-xl overflow-hidden flex flex-col min-w-0">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-cyan-500/10 flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]" />
              <span className="text-white text-sm font-semibold">Live Tactical Monitor</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" />Critical</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />High</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400 inline-block shadow-[0_0_4px_#22d3ee]" />Medium</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />Patrol</span>
            </div>
          </div>
          <div className="flex-1 relative">
            <TacticalMap />
          </div>
        </div>

        {/* Right: Live Feed */}
        <div className="w-80 xl:w-96 panel rounded-xl flex flex-col min-h-0 overflow-hidden shadow-2xl">
          <div className="px-4 py-2.5 border-b border-cyan-500/10 flex-shrink-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span className="text-white text-sm font-semibold">Incident Intelligence Feed</span>
              </div>
              <span className="text-slate-400 text-xs font-mono">{filteredIncidents.length} logs</span>
            </div>

            {/* Filter chips */}
            <div className="flex gap-1.5 flex-wrap">
              {TYPE_FILTERS.map(f => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all duration-150 border
                    ${activeFilter === f
                      ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/40 shadow-[0_0_8px_rgba(34,211,238,0.15)]'
                      : 'text-slate-400 border-slate-800 hover:border-cyan-500/20 hover:text-cyan-400 bg-slate-900/45'
                    }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Incident list */}
          <div className="flex-1 overflow-y-auto">
            {filteredIncidents.map((inc) => (
              <button
                key={inc.id}
                onClick={() => setSelectedIncident(inc)}
                className="w-full text-left px-4 py-3.5 border-b border-cyan-500/5 hover:bg-cyan-500/5 hover:border-cyan-500/10 transition-all duration-150 group"
              >
                <div className="flex items-start justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-cyan-500/80 font-bold">{inc.id}</span>
                    <span className={`badge ${SEVERITY_COLORS[inc.severity]}`}>{inc.severity}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 flex-shrink-0 mt-0.5 transition-colors" />
                </div>
                <div className="text-white text-sm font-semibold truncate group-hover:text-cyan-300 transition-colors">{inc.category}</div>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <MapPin className="w-3 h-3 text-slate-500 flex-shrink-0" />
                  <span className="text-slate-400 text-xs truncate">{inc.location}</span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-slate-500 text-[10px] font-mono">{inc.date} • {inc.time}</span>
                  <span className={`text-[10px] font-bold ${STATUS_COLORS[inc.status] || 'text-slate-400'}`}>{inc.status}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Incident Detail Slide Panel */}
      <SlidePanel
        isOpen={!!selectedIncident}
        onClose={() => setSelectedIncident(null)}
        title={selectedIncident?.category}
        subtitle={selectedIncident ? `${selectedIncident.id} • ${selectedIncident.date} ${selectedIncident.time}` : ''}
      >
        {selectedIncident && (
          <div className="space-y-5">
            {/* Status & Severity */}
            <div className="flex gap-3">
              <span className={`badge ${SEVERITY_COLORS[selectedIncident.severity]} text-xs px-3 py-1 font-bold`}>
                {selectedIncident.severity}
              </span>
              <span className={`badge text-xs px-3 py-1 font-bold ${
                selectedIncident.status === 'Resolved' ? 'badge-resolved' :
                selectedIncident.status === 'Dispatch Sent' ? 'badge-low' : 'badge-high'
              }`}>
                {selectedIncident.status}
              </span>
            </div>

            {/* Location */}
            <div className="panel rounded-xl p-4 shadow-xl">
              <div className="text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-2">Location Geocode</div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-white text-sm font-semibold">{selectedIncident.location}</div>
                  <div className="text-slate-400 text-xs mt-0.5">ZIP Code: {selectedIncident.zip}</div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <div className="text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-2">Incident Forensic Logs</div>
              <p className="text-slate-100 text-sm leading-relaxed bg-[#051424]/90 rounded-xl p-4 border border-cyan-500/10 shadow-inner">
                {selectedIncident.description}
              </p>
            </div>

            {/* Responding Unit */}
            <div className="panel rounded-xl p-4 shadow-xl">
              <div className="text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-2">Assigned Tactical Team</div>
              <div className="flex items-center gap-3">
                <div className="w-8.5 h-8.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
                  <Shield className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <div className="text-white text-sm font-semibold">{selectedIncident.unit}</div>
                  <div className="text-slate-400 text-xs">Patrol Unit Status: Active Responder</div>
                </div>
              </div>
            </div>

            {/* Investigation Timeline */}
            <div>
              <div className="text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-3">Response & Dispatch Timeline</div>
              <div className="space-y-3">
                {selectedIncident.notes?.map((note, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex-shrink-0 flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee] mt-1.5" />
                      {i < selectedIncident.notes.length - 1 && (
                        <div className="w-0.5 h-full bg-cyan-500/15 mt-1.5" />
                      )}
                    </div>
                    <div className="pb-2">
                      <div className="text-slate-200 text-sm leading-relaxed">{note}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reporter info */}
            <div className="panel rounded-xl p-4 shadow-xl">
              <div className="text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-2">Reporter Registry</div>
              {selectedIncident.anonymous ? (
                <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Anonymous Submission — Encrypted Node Protection
                </div>
              ) : (
                <div className="text-white text-sm font-mono">{selectedIncident.contact || 'Verified Citizen Account ID'}</div>
              )}
            </div>
          </div>
        )}
      </SlidePanel>
    </div>
  );
}
