// ============================================================
// AnalyticsView.jsx — AI Engine / Predictive Analytics View
// ============================================================
import { useState } from 'react';
import { Brain, Clock, Thermometer, Sun, Zap, BarChart2, TrendingUp, Info } from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import TacticalMap from '../components/TacticalMap';

const TIMESPANS = [
  { id: '24h', label: 'Next 24 Hours', description: 'High-confidence short-term prediction' },
  { id: '7d', label: 'Next 7 Days', description: 'Weekly trend forecast' },
  { id: '30d', label: 'Next 30 Days', description: 'Monthly pattern projection' },
];

const CATEGORY_COLORS = {
  Violent: '#ef4444',
  Property: '#f59e0b',
  Traffic: '#3b82f6',
  Suspicious: '#8b5cf6',
};

function BarChart({ data }) {
  const months = data.months;
  const predicted = data.predictedMonths;
  const allMonths = [...months.slice(0, -1), ...predicted];

  const maxVal = Math.max(
    ...Object.values(data.historical).flatMap(arr => arr),
    ...Object.values(data.predicted).flatMap(arr => arr.filter(v => v !== null))
  ) || 120;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-end gap-1.5 flex-1 px-2 pb-2">
        {allMonths.map((month, mi) => {
          const isPredicted = mi >= months.length - 1;
          return (
            <div key={month + mi} className="flex-1 flex flex-col items-center gap-1 min-w-0">
              {Object.entries(CATEGORY_COLORS).map(([cat, color]) => {
                const catKey = cat === 'Suspicious' ? 'Suspicious' : cat;
                const hist = data.historical[catKey === 'Suspicious' ? 'Suspicious' : catKey] || data.historical['Suspicious'];
                const pred = data.predicted[catKey === 'Suspicious' ? 'Suspicious' : catKey] || [];
                const val = isPredicted
                  ? (pred[mi - months.length + 1] ?? null)
                  : (hist[mi] ?? null);

                if (val === null) return null;
                const h = Math.round((val / maxVal) * 80);

                return (
                  <div
                    key={cat}
                    title={`${cat}: ${val}`}
                    style={{
                      width: '100%',
                      height: `${h}px`,
                      background: isPredicted
                        ? `${color}50`
                        : color,
                      border: isPredicted ? `1px dashed ${color}` : 'none',
                      borderRadius: '2px 2px 0 0',
                      transition: 'height 0.5s ease',
                      marginBottom: '1px',
                    }}
                  />
                );
              })}
              <div className={`text-[9px] font-mono ${isPredicted ? 'text-cyan-400 font-semibold' : 'text-slate-500'}`}>
                {month}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 px-2 pt-2 border-t border-cyan-500/10">
        {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
          <div key={cat} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm shadow" style={{ background: color }} />
            <span className="text-slate-400 text-[10px] font-mono">{cat}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-2.5 rounded-sm border border-dashed border-cyan-400 bg-cyan-400/20" />
          <span className="text-cyan-400 text-[10px] font-mono">Predicted</span>
        </div>
      </div>
    </div>
  );
}

function TimeOfDayChart() {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const riskByHour = [
    15, 10, 8, 6, 5, 7, 12, 18, 22, 25, 30, 35,
    32, 30, 28, 32, 38, 55, 72, 80, 68, 55, 42, 28
  ];
  const maxRisk = Math.max(...riskByHour);
  const now = 14; // current hour

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-end gap-0.5 flex-1 px-1 pb-2">
        {hours.map(h => {
          const risk = riskByHour[h];
          const height = Math.round((risk / maxRisk) * 85);
          const isNow = h === now;
          const color = risk > 60 ? '#ef4444' : risk > 40 ? '#f59e0b' : '#22d3ee';

          return (
            <div key={h} className="flex-1 flex flex-col items-center gap-1" title={`${h}:00 — Risk: ${risk}`}>
              <div
                style={{
                  width: '100%',
                  height: `${height}px`,
                  background: isNow ? '#22d3ee' : `${color}80`,
                  borderRadius: '2px 2px 0 0',
                  border: isNow ? '1px solid #22d3ee' : 'none',
                  transition: 'height 0.5s ease',
                  boxShadow: isNow ? '0 0 10px rgba(34,211,238,0.6)' : 'none',
                }}
              />
              {h % 6 === 0 && (
                <div className="text-[8px] text-slate-500 font-mono">{h}h</div>
              )}
            </div>
          );
        })}
      </div>
      <div className="text-[10px] text-slate-500 font-mono text-center border-t border-cyan-500/10 pt-1">
        Current hour: <span className="text-cyan-400 font-semibold">{now}:00</span> — Risk: <span className="text-amber-400 font-semibold">Elevated (peak 18–21h)</span>
      </div>
    </div>
  );
}

export default function AnalyticsView() {
  const { predictiveTimespan, setPredictiveTimespan, riskZones, riskFactors, trendData } = useSystem();
  const [expandedFactor, setExpandedFactor] = useState(null);

  const currentTimespan = TIMESPANS.find(t => t.id === predictiveTimespan);

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-cyan-400" />
              Predictive AI Engine Console
            </h1>
            <p className="text-slate-400 text-xs mt-0.5 font-mono">CyberReport ML core v4.5 — 94.7% accuracy on rolling geocode sets</p>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-[#051c33]/40 border border-cyan-500/20 flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span className="text-cyan-400 text-xs font-bold uppercase tracking-wider">Model Running</span>
          </div>
        </div>

        {/* Timespan Selector */}
        <div className="panel rounded-xl p-4 shadow-xl">
          <div className="text-cyan-400/80 text-[10px] font-mono uppercase tracking-widest mb-3 flex items-center gap-2 font-bold">
            <Clock className="w-3.5 h-3.5" />
            Prediction telemetry timespan
          </div>
          <div className="grid grid-cols-3 gap-2">
            {TIMESPANS.map(ts => (
              <button
                key={ts.id}
                onClick={() => setPredictiveTimespan(ts.id)}
                className={`p-3 rounded-lg text-left transition-all duration-200 border
                  ${predictiveTimespan === ts.id
                    ? 'bg-cyan-500/15 border-cyan-500/45 text-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.15)]'
                    : 'border-slate-800 text-slate-400 hover:border-cyan-500/20 hover:text-cyan-400 bg-slate-900/30'
                  }`}
              >
                <div className="font-bold text-sm">{ts.label}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{ts.description}</div>
              </button>
            ))}
          </div>

          {/* Risk zone summary */}
          <div className="mt-3 grid grid-cols-3 gap-3">
            {riskZones.map(z => (
              <div key={z.id} className="bg-[#030c17]/60 rounded-lg p-3 border border-cyan-500/10">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-slate-300 text-xs font-semibold">{z.label}</span>
                  <span className={`text-xs font-mono font-bold ${z.risk > 0.7 ? 'text-red-400' : 'text-amber-400'}`}>
                    {Math.round(z.risk * 100)}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${z.risk * 100}%`,
                      background: z.risk > 0.7 ? '#ef4444' : '#f59e0b',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Two-column charts + map */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
          {/* Map */}
          <div className="xl:col-span-2 panel rounded-xl overflow-hidden shadow-2xl" style={{ height: '320px' }}>
            <div className="px-4 py-2.5 border-b border-cyan-500/10 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]" />
              <span className="text-white text-sm font-semibold">Predictive Heatmap — {currentTimespan?.label}</span>
            </div>
            <div className="flex-1 h-[calc(100%-45px)]">
              <TacticalMap />
            </div>
          </div>

          {/* Charts column */}
          <div className="xl:col-span-3 space-y-4">
            {/* Bar chart */}
            <div className="panel rounded-xl p-4 shadow-2xl" style={{ height: '150px' }}>
              <div className="flex items-center gap-2 mb-2">
                <BarChart2 className="w-4 h-4 text-cyan-400" />
                <span className="text-white text-sm font-semibold">Historical vs. Predicted Incidents by Category</span>
              </div>
              <div style={{ height: 'calc(100% - 32px)' }}>
                <BarChart data={trendData} />
              </div>
            </div>

            {/* Time of day chart */}
            <div className="panel rounded-xl p-4 shadow-2xl" style={{ height: '150px' }}>
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
                <span className="text-white text-sm font-semibold">Hourly Risk Distribution (Today)</span>
              </div>
              <div style={{ height: 'calc(100% - 32px)' }}>
                <TimeOfDayChart />
              </div>
            </div>
          </div>
        </div>

        {/* Risk Factors Panel */}
        <div className="panel rounded-xl p-4 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <span className="text-white text-sm font-semibold">Contributing Threat vector parameters weightings</span>
            <span className="text-slate-500 text-xs font-mono ml-auto">Model weight snapshot • {new Date().toLocaleTimeString()}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {riskFactors.map((factor, i) => (
              <div
                key={i}
                className="bg-[#030c17]/60 border border-cyan-500/10 rounded-xl p-4 cursor-pointer hover:border-cyan-500/25 transition-all shadow-md"
                onClick={() => setExpandedFactor(expandedFactor === i ? null : i)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{factor.icon}</span>
                    <span className="text-white text-sm font-semibold">{factor.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold font-mono ${
                      factor.value > 70 ? 'text-red-400' :
                      factor.value > 50 ? 'text-amber-400' : 'text-cyan-400'
                    }`}>{factor.value}%</span>
                    <Info className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                </div>
                <div className="progress-bar mb-2">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${factor.value}%`,
                      background: factor.value > 70 ? 'linear-gradient(90deg, #ef4444, #be123c)' :
                        factor.value > 50 ? 'linear-gradient(90deg, #f59e0b, #d97706)' :
                        'linear-gradient(90deg, #06b6d4, #0891b2)',
                    }}
                  />
                </div>
                <div className={`accordion-content ${expandedFactor === i ? 'open' : ''}`}>
                  <p className="text-slate-400 text-xs leading-relaxed pt-2 border-t border-cyan-500/10">
                    {factor.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
