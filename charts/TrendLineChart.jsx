// ============================================================
// TrendLineChart.jsx — Yearly Crime Trend (Recharts)
// ============================================================
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = {
  total: '#60a5fa',
  violent: '#ef4444',
  property: '#f59e0b',
  cyber: '#8b5cf6',
  women: '#ec4899',
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload) return null;
  return (
    <div className="chart-tooltip">
      <div className="text-white font-bold text-sm mb-2">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-xs mb-1">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="text-white font-mono font-semibold">{p.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

export default function TrendLineChart({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" />
        <XAxis dataKey="year" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: '#334155' }} />
        <YAxis tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: '#334155' }} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
        <Tooltip content={<CustomTooltip />} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', fontFamily: 'Outfit' }} />
        <Line type="monotone" dataKey="total" name="Total" stroke={COLORS.total} strokeWidth={2.5} dot={{ r: 4, fill: COLORS.total }} activeDot={{ r: 6 }} />
        <Line type="monotone" dataKey="violent" name="Violent" stroke={COLORS.violent} strokeWidth={1.5} dot={{ r: 3 }} />
        <Line type="monotone" dataKey="property" name="Property" stroke={COLORS.property} strokeWidth={1.5} dot={{ r: 3 }} />
        <Line type="monotone" dataKey="cyber" name="Cyber" stroke={COLORS.cyber} strokeWidth={1.5} dot={{ r: 3 }} />
        <Line type="monotone" dataKey="women" name="Women" stroke={COLORS.women} strokeWidth={1.5} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
