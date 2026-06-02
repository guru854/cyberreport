import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0];
  return (
    <div className="chart-tooltip">
      <div className="text-white font-bold text-xs flex items-center gap-2">
        <span className="w-2 h-2 rounded-full" style={{ background: data.payload.color || data.color }} />
        {data.name}
      </div>
      <div className="text-slate-400 text-[10px] mt-1">
        Share: <span className="text-white font-mono font-bold">{data.value}%</span>
      </div>
    </div>
  );
}

export default function CrimeDonutChart({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="48%"
          innerRadius={45}
          outerRadius={65}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={entry.color} 
              stroke="rgba(15, 23, 42, 0.8)" 
              strokeWidth={2}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="circle"
          layout="horizontal"
          verticalAlign="bottom"
          align="center"
          wrapperStyle={{ fontSize: '10px', fontFamily: 'Outfit', paddingTop: '10px' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
