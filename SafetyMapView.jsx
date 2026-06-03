// ============================================================
// views/SafetyMapView.jsx — Public Interactive Safety Map
// Real Leaflet map with live incidents from the backend
// ============================================================
import { useState, useEffect } from 'react';
import { MapPin, AlertTriangle, RefreshCw, Loader2, Compass, HelpCircle } from 'lucide-react';
import CrimeMap from '../components/maps/CrimeMap';
import { mapApi } from '../services/api';
import { useSystem } from '../context/SystemContext';

export default function SafetyMapView() {
  const { incidents: localIncidents } = useSystem();
  
  // Local state for fetched incidents
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [usingLocal, setUsingLocal] = useState(false);
  
  // Geolocation state
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);

  // Dropdown states (working copy)
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ANY');
  const [dateRangeFilter, setDateRangeFilter] = useState('30');
  const [mapLayerFilter, setMapLayerFilter] = useState('markers');

  // Applied filter state (source of truth for filtering)
  const [appliedFilters, setAppliedFilters] = useState({
    category: 'ALL',
    status: 'ALL',
    severity: 'ANY',
    dateRange: '30',
    mapLayer: 'markers',
  });

  const fetchIncidents = async () => {
    setLoading(true);
    setError(null);
    try {
      // Query with the applied date range
      const daysParam = appliedFilters.dateRange === 'ALL_TIME' ? 365 : parseInt(appliedFilters.dateRange);
      const res = await mapApi.incidents({ days: daysParam });
      setIncidents(res.data.incidents || []);
      setUsingLocal(false);
    } catch (err) {
      console.warn('API unavailable, using local data:', err.message);
      setUsingLocal(true);
      
      // Transform local incident format to match API format
      const mapped = localIncidents.map(inc => ({
        id: inc.id,
        incidentId: inc.id,
        title: inc.category,
        severity: inc.severity?.toUpperCase() || 'MEDIUM',
        status: inc.status?.toUpperCase()?.replace(/ /g, '_') || 'PENDING',
        latitude: 18.5 + (Math.random() - 0.5) * 5,
        longitude: 73.8 + (Math.random() - 0.5) * 5,
        locationName: inc.location,
        category: { name: inc.type },
        incidentDate: inc.date,
      }));
      setIncidents(mapped);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when date range changes
  useEffect(() => {
    fetchIncidents();
  }, [appliedFilters.dateRange]);

  const handleApplyFilters = () => {
    setAppliedFilters({
      category: categoryFilter,
      status: statusFilter,
      severity: severityFilter,
      dateRange: dateRangeFilter,
      mapLayer: mapLayerFilter,
    });
  };

  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
        setLocating(false);
      },
      (error) => {
        console.error("Error getting location:", error);
        setLocating(false);
        alert("Unable to fetch location. Please ensure site location permissions are granted.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Client-side filtering on fetched incidents
  const filteredIncidents = incidents.filter(incident => {
    // 1. Category Filter
    if (appliedFilters.category !== 'ALL') {
      const catName = incident.category?.name?.toLowerCase() || '';
      const typeName = incident.title?.toLowerCase() || ''; // fallback
      const target = appliedFilters.category.toLowerCase();
      if (!catName.includes(target) && !typeName.includes(target)) return false;
    }

    // 2. Status Filter
    if (appliedFilters.status !== 'ALL') {
      const statusName = incident.status?.toUpperCase() || '';
      if (appliedFilters.status === 'VERIFIED') {
        if (statusName !== 'VERIFIED' && statusName !== 'APPROVED' && statusName !== 'RESOLVED' && statusName !== 'DISPATCH_SENT') return false;
      } else if (appliedFilters.status === 'PENDING') {
        if (statusName !== 'PENDING') return false;
      } else if (appliedFilters.status === 'UNDER_REVIEW') {
        if (statusName !== 'UNDER_REVIEW' && statusName !== 'UNDER_INVESTIGATION') return false;
      }
    }

    // 3. Severity Filter
    if (appliedFilters.severity !== 'ANY') {
      const severityMap = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1, MINOR: 0 };
      const currentSev = severityMap[incident.severity?.toUpperCase()] || 0;
      const minSev = severityMap[appliedFilters.severity] || 0;
      if (currentSev < minSev) return false;
    }

    return true;
  });

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[#051424]">
      {/* Title Header */}
      <div className="px-5 py-4 border-b border-cyan-500/10 flex items-center justify-between flex-shrink-0 bg-[#051424]/90 backdrop-blur-md">
        <h1 className="text-white font-extrabold text-lg tracking-tight uppercase">Crime Map</h1>
        {usingLocal && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-amber-400 text-xs font-mono">Offline Simulation</span>
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className="px-5 py-3.5 border-b border-cyan-500/10 bg-[#051424]/60 flex flex-wrap items-center gap-4 flex-shrink-0">
        {/* Category Filter */}
        <div className="flex flex-col gap-1 min-w-[130px]">
          <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Category</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#0b1624] border border-cyan-500/15 rounded-lg text-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-cyan-500/40"
          >
            <option value="ALL">All</option>
            <option value="Burglary">Burglary</option>
            <option value="Theft">Theft</option>
            <option value="Vehicle Theft">Vehicle Theft</option>
            <option value="Assault">Assault</option>
            <option value="Murder">Murder</option>
            <option value="Rioting">Rioting</option>
            <option value="Harassment">Harassment</option>
            <option value="Domestic Violence">Domestic Violence</option>
            <option value="Phishing">Phishing</option>
            <option value="Online Fraud">Online Fraud</option>
            <option value="Suspicious Activity">Suspicious Activity</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="flex flex-col gap-1 min-w-[110px]">
          <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Status</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#0b1624] border border-cyan-500/15 rounded-lg text-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-cyan-500/40"
          >
            <option value="ALL">All</option>
            <option value="VERIFIED">Verified</option>
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Under Review</option>
          </select>
        </div>

        {/* Severity Filter */}
        <div className="flex flex-col gap-1 min-w-[110px]">
          <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Min Severity</span>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-[#0b1624] border border-cyan-500/15 rounded-lg text-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-cyan-500/40"
          >
            <option value="ANY">Any</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Moderate</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        {/* Date Range Filter */}
        <div className="flex flex-col gap-1 min-w-[120px]">
          <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Date Range</span>
          <select
            value={dateRangeFilter}
            onChange={(e) => setDateRangeFilter(e.target.value)}
            className="bg-[#0b1624] border border-cyan-500/15 rounded-lg text-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-cyan-500/40"
          >
            <option value="1">Last 24 hours</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="ALL_TIME">All time</option>
          </select>
        </div>

        {/* Map Layer Filter */}
        <div className="flex flex-col gap-1 min-w-[110px]">
          <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Map Layer</span>
          <select
            value={mapLayerFilter}
            onChange={(e) => setMapLayerFilter(e.target.value)}
            className="bg-[#0b1624] border border-cyan-500/15 rounded-lg text-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-cyan-500/40"
          >
            <option value="markers">Markers</option>
            <option value="heatmap">Heatmap</option>
            <option value="both">Both</option>
          </select>
        </div>

        {/* Actions */}
        <div className="flex items-end gap-2.5 mt-4 sm:mt-0">
          <button
            onClick={handleApplyFilters}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all shadow-[0_0_15px_rgba(37,99,235,0.35)]"
          >
            Apply
          </button>
          
          <button
            onClick={handleLocateUser}
            disabled={locating}
            className="flex items-center gap-1.5 px-4 py-2 border border-blue-500/40 hover:border-blue-500 text-blue-400 hover:bg-blue-500/10 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
          >
            📍 {locating ? 'Locating...' : 'My Location'}
          </button>
        </div>
      </div>

      {/* Main Content Split Area */}
      <div className="flex flex-1 min-h-0 gap-4 p-4 relative z-10">
        {/* Left Side - The Map */}
        <div className="flex-1 panel rounded-2xl overflow-hidden border border-cyan-500/15 relative">
          {loading && incidents.length === 0 ? (
            <div className="flex items-center justify-center h-full bg-[#051424]/90">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
                <span className="text-slate-400 text-xs font-bold font-mono uppercase tracking-widest">Loading Map coordinates...</span>
              </div>
            </div>
          ) : (
            <CrimeMap
              incidents={filteredIncidents}
              height="100%"
              onMarkerClick={setSelectedIncident}
              layerMode={appliedFilters.mapLayer}
              userLocation={userLocation}
            />
          )}
        </div>

        {/* Right Side - Info Panel */}
        <div className="w-80 flex flex-col gap-4 overflow-y-auto">
          {/* Map Statistics */}
          <div className="panel rounded-2xl p-5 border border-cyan-500/15 bg-[#051424]/80 shadow-lg">
            <div className="flex items-center gap-2 border-b border-cyan-500/10 pb-2 mb-3">
              <span className="text-slate-300 font-bold text-sm tracking-tight uppercase">📊 Map Statistics</span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span className="text-slate-400 text-xs font-medium">Incidents shown</span>
              <span className="text-white font-black font-mono text-base">{filteredIncidents.length}</span>
            </div>
          </div>

          {/* Legend Panel */}
          <div className="panel rounded-2xl p-5 border border-cyan-500/15 bg-[#051424]/80 shadow-lg">
            <div className="flex items-center gap-2 border-b border-cyan-500/10 pb-2 mb-4">
              <span className="text-slate-300 font-bold text-sm tracking-tight uppercase">🧭 Legend</span>
            </div>

            {/* Severity Section */}
            <div className="space-y-2 mb-5">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Severity</div>
              <div className="space-y-2 pl-1">
                <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                  <div className="w-3 h-3 rounded-full bg-[#ef4444] border border-white/20 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                  Critical (5)
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                  <div className="w-3 h-3 rounded-full bg-[#f59e0b] border border-white/20 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                  High (4)
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                  <div className="w-3 h-3 rounded-full bg-[#3b82f6] border border-white/20 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                  Moderate (3)
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                  <div className="w-3 h-3 rounded-full bg-[#22c55e] border border-white/20 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                  Low (2)
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                  <div className="w-3 h-3 rounded-full bg-[#10b981] border border-white/20 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  Minor (1)
                </div>
              </div>
            </div>

            {/* Status Section */}
            <div className="space-y-2">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Status</div>
              <div className="space-y-2.5 pl-1">
                <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                  <div className="w-3 h-3 rounded-full bg-[#10b981] shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                  Verified
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                  <div className="w-3 h-3 rounded-full border-2 border-[#f59e0b]" />
                  Pending
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                  <div className="w-3 h-3 rounded-full border-2 border-[#3b82f6]" />
                  Under Review
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
