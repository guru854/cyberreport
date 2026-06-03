import { useSystem } from '../context/SystemContext';
import AgeGroupChart from '../components/charts/AgeGroupChart';
import { Users, Award, AlertTriangle, HelpCircle } from 'lucide-react';

export default function DemographicsView() {
  const { stateData } = useSystem();

  if (!stateData) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 font-mono text-sm">
        Select a state to load demographics...
      </div>
    );
  }

  // Circular gauge config for recidivism rate
  const recidivismRate = stateData.recidivism || 0;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (recidivismRate / 100) * circumference;

  return (
    <div className="flex flex-col h-full overflow-y-auto custom-scrollbar">
      <div className="p-4 space-y-4">
        
        {/* View Header */}
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400 animate-pulse" />
            Offender Demographics & Social Correlations
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">Analysing repeat offender rates, age brackets, and socio-economic crime drivers</p>
        </div>

        {/* Top Demographics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          
          {/* Age Distribution Chart (Left Column - 3 units) */}
          <div className="lg:col-span-3 panel rounded-xl p-4 flex flex-col h-[320px] shadow-2xl">
            <div>
              <h2 className="text-white font-semibold text-sm">Offender Age Distribution</h2>
              <p className="text-slate-400 text-[10px] mt-0.5 font-mono">Percentage and total arrest share by age bracket</p>
            </div>
            <div className="flex-1 min-h-0">
              <AgeGroupChart data={stateData.ageGroups} />
            </div>
          </div>

          {/* Recidivism Circular Gauge (Right Column - 2 units) */}
          <div className="lg:col-span-2 panel rounded-xl p-4 flex flex-col items-center justify-center h-[320px] text-center bg-gradient-to-br from-[#051c33]/30 via-[#030c17]/60 to-[#020b14] shadow-2xl">
            <div className="w-full text-left mb-2">
              <h2 className="text-white font-semibold text-sm flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500 animate-bounce" /> Recidivism Index
              </h2>
              <p className="text-slate-400 text-[10px] mt-0.5 font-mono">Rate of repeat offenders returning to custody within 3 years</p>
            </div>

            <div className="relative flex items-center justify-center my-4">
              {/* SVG Ring Gauge */}
              <svg className="w-36 h-36 transform -rotate-90">
                {/* Background Ring */}
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  stroke="#051424"
                  strokeWidth="8"
                  fill="transparent"
                />
                {/* Active Ring */}
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  stroke="url(#recidivismGradient)"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                />
                <defs>
                  <linearGradient id="recidivismGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#ef4444" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Gauge Text */}
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-white text-2xl font-black font-mono">{recidivismRate}%</span>
                <span className="text-slate-400 text-[8px] font-mono tracking-widest uppercase font-bold">Repeat Rate</span>
              </div>
            </div>

            <div className="bg-[#030c17]/60 border border-cyan-500/10 p-3 rounded-lg w-full text-left shadow-inner">
              <div className="text-cyan-400 text-xs font-bold font-mono uppercase tracking-wider">Risk Analysis</div>
              <p className="text-slate-350 text-xs mt-1 leading-relaxed">
                {recidivismRate > 30 
                  ? 'High re-offence density detected. Recommending post-custody rehabilitation programs and targeted suburban probation mapping.'
                  : 'Stable recidivism rate. Standard community surveillance and police outreach models deployed.'}
              </p>
            </div>
          </div>

        </div>

        {/* Bottom Panel: Social Correlation Analysis */}
        <div className="panel rounded-xl p-5 shadow-2xl">
          <div className="mb-4">
            <h2 className="text-white font-semibold text-sm">Socio-Economic Correlation Insights</h2>
            <p className="text-slate-400 text-[10px] mt-0.5 font-mono">Analysing external triggers: literacy disparity, unemployment hotspots, and density indexes</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Literacy Indicator */}
            <div className="bg-[#030c17]/60 border border-cyan-500/10 rounded-xl p-4 flex flex-col justify-between shadow-lg hover:border-cyan-500/25 transition-colors">
              <div>
                <div className="text-cyan-400/80 text-[10px] font-mono tracking-wider uppercase mb-1 font-bold">State Literacy Rate</div>
                <div className="text-white text-xl font-bold font-mono">{stateData.literacyRate}%</div>
              </div>
              <p className="text-slate-450 text-[11px] mt-2.5 leading-relaxed">
                Areas with lower literacy percentages exhibit a higher density of violent crimes. High correlation identified between education access and violent assault drop.
              </p>
            </div>

            {/* Unemployment Indicator */}
            <div className="bg-[#030c17]/60 border border-cyan-500/10 rounded-xl p-4 flex flex-col justify-between shadow-lg hover:border-cyan-500/25 transition-colors">
              <div>
                <div className="text-cyan-400/80 text-[10px] font-mono tracking-wider uppercase mb-1 font-bold">Unemployment Index</div>
                <div className="text-white text-xl font-bold font-mono">{stateData.unemployment}%</div>
              </div>
              <p className="text-slate-455 text-[11px] mt-2.5 leading-relaxed">
                Unemployment rates above 6.0% strongly correlate with an increase in opportunistic property crimes (two-wheeler theft and domestic burglary).
              </p>
            </div>

            {/* NCRB Rank Indicator */}
            <div className="bg-[#030c17]/60 border border-cyan-500/10 rounded-xl p-4 flex flex-col justify-between shadow-lg hover:border-cyan-500/25 transition-colors">
              <div>
                <div className="text-cyan-400/80 text-[10px] font-mono tracking-wider uppercase mb-1 font-bold">National NCRB Crime Volume Rank</div>
                <div className="text-rose-500 text-xl font-bold font-mono">#{stateData.ncrbRank}</div>
              </div>
              <p className="text-slate-460 text-[11px] mt-2.5 leading-relaxed">
                Reflects absolute registered FIR counts. Highly populated hubs like Maharashtra and Uttar Pradesh top the rank due to population scale.
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
