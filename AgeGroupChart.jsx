import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="text-white font-bold text-xs mb-1">{data.group}</div>
      <div className="text-slate-400 text-[10px] space-y-0.5">
        <div>Distribution: <span className="text-blue-400 font-mono font-bold">{data.value}%</span></div>
        <div>Estimated Count: <span className="text-white font-mono">{data.count.toLocaleString()}</span></div>
      </div>
    </div>
  );
}

const COLORS = ['#8b5cf6', '#3b82f6', '#06b6d4', '#f59e0b'];

export default function AgeGroupChart({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 15, right: 10, left: -25, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.2)" vertical={false} />
        <XAxis 
          dataKey="group" 
          tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'Outfit' }}
          axisLine={{ stroke: '#334155' }}
        />
        <YAxis 
          tick={{ fill: '#64748b', fontSize: 9, fontFamily: 'JetBrains Mono' }}
          axisLine={{ stroke: '#334155' }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={36}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
