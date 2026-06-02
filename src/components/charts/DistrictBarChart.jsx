import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="text-white font-bold text-xs mb-1">{data.name}</div>
      <div className="text-slate-400 text-[10px] space-y-0.5">
        <div>Risk Index: <span className="text-red-400 font-mono font-bold">{data.risk}%</span></div>
        <div>Incidents logged: <span className="text-white font-mono">{data.incidents.toLocaleString()}</span></div>
      </div>
    </div>
  );
}

export default function DistrictBarChart({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 5, right: 15, left: -10, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.2)" horizontal={false} />
        <XAxis 
          type="number" 
          domain={[0, 100]} 
          tick={{ fill: '#64748b', fontSize: 9, fontFamily: 'JetBrains Mono' }}
          axisLine={{ stroke: '#334155' }}
        />
        <YAxis 
          dataKey="name" 
          type="category" 
          tick={{ fill: '#e2e8f0', fontSize: 10, fontFamily: 'Outfit' }}
          width={100}
          axisLine={{ stroke: '#334155' }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="risk" radius={[0, 4, 4, 0]} barSize={12}>
          {data.map((entry, index) => {
            // High risk gets red, medium amber, low blue
            const color = entry.risk >= 80 ? '#ef4444' : entry.risk >= 60 ? '#f59e0b' : '#3b82f6';
            return <Cell key={`cell-${index}`} fill={color} />;
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
