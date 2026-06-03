import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, MapPin, Users, Award, Globe } from 'lucide-react';
import { useSystem } from '../context/SystemContext';

export default function StateSelector() {
  const { selectedState, setSelectedState, stateData, stateList } = useSystem();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter states based on search query
  const filteredStates = stateList.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.capital.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group states by region
  const groupedStates = filteredStates.reduce((acc, state) => {
    if (!acc[state.region]) acc[state.region] = [];
    acc[state.region].push(state);
    return acc;
  }, {});

  const handleSelect = (stateKey) => {
    setSelectedState(stateKey);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div className="relative z-40" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all hover:bg-slate-800/80 text-left min-w-[240px] focus:outline-none focus:ring-1 focus:ring-blue-500/50 shadow-lg shadow-black/20"
      >
        <div className="w-8 h-8 rounded bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 flex-shrink-0 font-bold text-xs font-mono">
          {stateData?.code || 'IN'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider leading-none">Selected Jurisdiction</div>
          <div className="text-white text-sm font-semibold truncate mt-0.5">{stateData?.name || 'India'}</div>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-[290px] sm:w-[340px] md:w-[380px] rounded-xl border border-slate-800 bg-slate-950/95 backdrop-blur-md shadow-2xl shadow-black/80 flex flex-col max-h-[480px] overflow-hidden animate-fade-in">
          {/* Search Header */}
          <div className="p-3 border-b border-slate-800 flex items-center gap-2 flex-shrink-0 bg-slate-900/40">
            <Search className="w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search State or Union Territory..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-white text-xs placeholder-slate-500 border-none outline-none focus:ring-0 py-0.5"
              autoFocus
            />
          </div>

          {/* Active State Profile Info (Quick Snapshot) */}
          <div className="px-4 py-3 bg-gradient-to-r from-blue-950/20 to-slate-950 border-b border-slate-800/60 flex-shrink-0 flex items-center justify-between">
            <div>
              <div className="text-white text-xs font-bold font-mono tracking-wide">{stateData?.name} Hub</div>
              <div className="text-slate-500 text-[10px] flex items-center gap-1 mt-0.5">
                <MapPin className="w-2.5 h-2.5 text-blue-400" /> Capital: {stateData?.capital}
              </div>
            </div>
            <div className="flex gap-2">
              <div className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-center">
                <div className="text-[8px] text-slate-500 uppercase font-mono tracking-wider leading-none">Rank</div>
                <div className="text-red-400 text-xs font-bold font-mono mt-0.5 flex items-center gap-0.5 justify-center">
                  <Award className="w-2.5 h-2.5" /> #{stateData?.ncrbRank}
                </div>
              </div>
              <div className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-center">
                <div className="text-[8px] text-slate-500 uppercase font-mono tracking-wider leading-none">Pop</div>
                <div className="text-blue-400 text-xs font-bold font-mono mt-0.5 flex items-center gap-0.5 justify-center">
                  <Users className="w-2.5 h-2.5" /> {stateData?.population}
                </div>
              </div>
            </div>
          </div>

          {/* List of States Grouped by Region */}
          <div className="flex-1 overflow-y-auto p-2 space-y-3 custom-scrollbar">
            {Object.keys(groupedStates).length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs font-mono">
                No matching jurisdictions found
              </div>
            ) : (
              Object.entries(groupedStates).map(([region, states]) => (
                <div key={region} className="space-y-1">
                  <div className="px-2.5 py-1 text-[9px] font-mono tracking-widest text-slate-500 uppercase font-bold bg-slate-900/20 rounded flex items-center gap-1.5">
                    <Globe className="w-2.5 h-2.5 text-blue-500/60" /> {region} Region
                  </div>
                  <div className="grid grid-cols-1 gap-0.5">
                    {states.map(state => {
                      const isSelected = state.key === selectedState;
                      return (
                        <button
                          key={state.key}
                          onClick={() => handleSelect(state.key)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-all group
                            ${isSelected
                              ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                              : 'text-slate-400 hover:bg-slate-900/60 hover:text-white border border-transparent'
                            }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate group-hover:text-blue-300 transition-colors">
                              {state.name}
                            </div>
                            <div className="text-[9px] text-slate-500 mt-0.5">
                              Cap: {state.capital} • Pop: {state.population}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 font-mono text-[9.5px]">
                            <span className="text-slate-500">NCRB</span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold
                              ${state.ncrbRank <= 5 ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                state.ncrbRank <= 15 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                'bg-slate-800 text-slate-400'}`}>
                              #{state.ncrbRank}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
