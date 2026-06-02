// ============================================================
// AlertTicker.jsx — Scrolling Critical Alert Banner
// ============================================================
import { Radio, AlertCircle } from 'lucide-react';
import { useSystem } from '../context/SystemContext';

export default function AlertTicker() {
  const { alertMessages } = useSystem();
  const combined = [...alertMessages, ...alertMessages].join('     •     ');

  return (
    <div className="flex items-center h-9 bg-red-950/40 border-b border-red-900/30 overflow-hidden flex-shrink-0">
      {/* Label */}
      <div className="flex items-center gap-2 px-4 py-1 bg-red-600/90 h-full flex-shrink-0">
        <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
        <Radio className="w-3.5 h-3.5 text-white" />
        <span className="text-white text-[10px] font-bold tracking-widest uppercase font-mono">Live Alert</span>
      </div>

      {/* Ticker */}
      <div className="ticker-wrap flex-1 h-full flex items-center">
        <div className="ticker-content text-red-300 text-xs font-mono whitespace-nowrap">
          {combined}
        </div>
      </div>

      {/* Alert count */}
      <div className="flex items-center gap-1.5 px-4 flex-shrink-0 border-l border-red-900/30">
        <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
        <span className="text-amber-400 text-[10px] font-mono font-bold">7 ACTIVE</span>
      </div>
    </div>
  );
}
