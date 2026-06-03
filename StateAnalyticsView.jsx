import { useSystem } from '../context/SystemContext';
import TrendLineChart from '../components/charts/TrendLineChart';
import CrimeDonutChart from '../components/charts/CrimeDonutChart';
import DistrictBarChart from '../components/charts/DistrictBarChart';
import { Shield, MapPin, Users, Award, Percent, BookOpen } from 'lucide-react';

export default function StateAnalyticsView() {
  const { stateData } = useSystem();

  if (!stateData) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 font-mono text-sm">
        Select a state to load analytics...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto custom-scrollbar">
      <div className="p-4 space-y-4">
        
        {/* Header Profile Dashboard */}
        <div className="relative panel rounded-xl p-5 overflow-hidden bg-gradient-to-r from-[#051c33]/30 via-[#030c17]/60 to-[#020b14] shadow-2xl border-cyan-500/10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full filter blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 z-10 relative">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-400 shadow-md shadow-cyan-500/10">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white tracking-wide">{stateData.name} Analytics Profile</h1>
                  <p className="text-slate-400 text-xs mt-0.5">NCRB-aligned crime forecasting and geospatial statistics</p>
                </div>
              </div>
            </div>

            {/* Quick stats grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#030c17]/60 p-3 rounded-lg border border-cyan-500/10 shadow-lg">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                <div>
                  <div className="text-[9px] text-slate-500 font-mono leading-none">CAPITAL</div>
                  <div className="text-white text-xs font-bold mt-0.5">{stateData.capital}</div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                <div>
                  <div className="text-[9px] text-slate-500 font-mono leading-none">POPULATION</div>
                  <div className="text-white text-xs font-bold mt-0.5">{stateData.population}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                <div>
                  <div className="text-[9px] text-slate-500 font-mono leading-none">LITERACY RATE</div>
                  <div className="text-white text-xs font-bold mt-0.5">{stateData.literacyRate}%</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Award className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                <div>
                  <div className="text-[9px] text-slate-500 font-mono leading-none">NCRB RANK</div>
                  <div className="text-rose-400 text-xs font-bold mt-0.5">#{stateData.ncrbRank}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Analytics charts grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          
          {/* Yearly Trend Chart */}
          <div className="lg:col-span-2 panel rounded-xl p-4 flex flex-col h-[320px] shadow-2xl">
            <div className="mb-4">
              <h2 className="text-white font-semibold text-sm">Yearly Crime Trend (2010-2025)</h2>
              <p className="text-slate-400 text-[10px] mt-0.5 font-mono">Statistical breakdown of crimes from 2010 to 2025</p>
            </div>
            <div className="flex-1 min-h-0">
              <TrendLineChart data={stateData.yearlyTrend} />
            </div>
          </div>

          {/* Crime Category Distribution (Donut Chart) */}
          <div className="panel rounded-xl p-4 flex flex-col h-[320px] shadow-2xl">
            <div className="mb-2">
              <h2 className="text-white font-semibold text-sm">Crime Classification Share</h2>
              <p className="text-slate-400 text-[10px] mt-0.5 font-mono">Percentage breakdown by crime sector</p>
            </div>
            <div className="flex-1 min-h-0">
              <CrimeDonutChart data={stateData.crimeDistribution} />
            </div>
          </div>

        </div>

        {/* Districts and Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          
          {/* District Risk Scores */}
          <div className="lg:col-span-3 panel rounded-xl p-4 flex flex-col h-[280px] shadow-2xl">
            <div className="mb-4">
              <h2 className="text-white font-semibold text-sm">Top High-Risk Districts</h2>
              <p className="text-slate-400 text-[10px] mt-0.5 font-mono">Top 5 jurisdictions ranked by computed threat/risk index</p>
            </div>
            <div className="flex-1 min-h-0">
              <DistrictBarChart data={stateData.topDistricts} />
            </div>
          </div>

          {/* Core Insights panel */}
          <div className="lg:col-span-2 panel rounded-xl p-4 flex flex-col h-[280px] overflow-hidden shadow-2xl">
            <h2 className="text-white font-semibold text-sm mb-3">State-Specific Correlations</h2>
            
            <div className="flex-1 overflow-y-auto space-y-2.5 custom-scrollbar pr-1">
              {stateData.socioEconomic?.map((bullet, idx) => (
                <div key={idx} className="flex gap-2.5 bg-[#030c17]/60 border border-cyan-500/10 p-3 rounded-lg hover:border-cyan-500/25 transition-colors shadow-inner">
                  <div className="w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                    {idx + 1}
                  </div>
                  <p className="text-slate-200 text-xs leading-relaxed">{bullet}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
