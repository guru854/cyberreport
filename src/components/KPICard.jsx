// ============================================================
// KPICard.jsx — Key Performance Indicator Cards
// ============================================================
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function KPICard({ title, value, unit, delta, deltaLabel, icon: Icon, color, description }) {
  const colorMap = {
    red: { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400', icon: 'text-red-400', glow: 'glow-red' },
    amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', icon: 'text-amber-400', glow: 'glow-amber' },
    emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', icon: 'text-emerald-400', glow: 'glow-emerald' },
    blue: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', text: 'text-cyan-400', icon: 'text-cyan-400', glow: 'glow-blue' },
  };
  const c = colorMap[color] || colorMap.blue;
  const isPositive = delta > 0;

  return (
    <div className={`panel rounded-xl p-5 border ${c.border} relative overflow-hidden group hover:scale-[1.01] transition-transform duration-200 shadow-xl`}>
      {/* Background glow */}
      <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full ${c.bg} opacity-50 blur-xl`} />

      <div className="relative">
        <div className="flex items-start justify-between mb-3">
          <div className={`p-2.5 rounded-lg ${c.bg} border ${c.border}`}>
            <Icon className={`w-5 h-5 ${c.icon}`} />
          </div>
          {delta !== undefined && (
            <div className={`flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded-full
              ${isPositive ? 'text-red-400 bg-red-500/10 border border-red-500/25' : 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/25'}`}>
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {isPositive ? '+' : ''}{delta}%
            </div>
          )}
        </div>

        <div className={`text-3xl font-black tracking-tight mb-1 ${c.text} font-mono`}>
          {value}{unit && <span className="text-lg ml-1 opacity-70">{unit}</span>}
        </div>
        <div className="text-white text-sm font-semibold mb-1">{title}</div>
        {description && <div className="text-slate-400 text-xs">{description}</div>}
        {deltaLabel && (
          <div className="text-slate-500 text-[10px] mt-1 font-mono">{deltaLabel}</div>
        )}
      </div>
    </div>
  );
}
