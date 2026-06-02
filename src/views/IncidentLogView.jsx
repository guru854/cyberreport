// ============================================================
// IncidentLogView.jsx — Live Public Ledger & Searchable Grid
// ============================================================
import { useState, useMemo } from 'react';
import { Search, Filter, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, MapPin, Shield, MessageCircle } from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import { SlidePanel } from '../components/Modal';

const PAGE_SIZE = 8;

const STATUSES = ['All', 'Under Investigation', 'Dispatch Sent', 'Resolved'];
const SEVERITIES = ['All', 'Critical', 'High', 'Medium', 'Low'];

const SEVERITY_BADGE = {
  Critical: 'badge-critical',
  High: 'badge-high',
  Medium: 'badge-medium',
  Low: 'badge-low',
};

const STATUS_COLOR = {
  'Dispatch Sent': 'text-emerald-400',
  'Under Investigation': 'text-amber-400',
  'Resolved': 'text-slate-500',
};

export default function IncidentLogView() {
  const { incidents } = useSystem();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [zipFilter, setZipFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortCol, setSortCol] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    return incidents.filter(inc => {
      const q = search.toLowerCase();
      const matchSearch = !q || inc.id.toLowerCase().includes(q) || inc.category.toLowerCase().includes(q)
        || inc.location.toLowerCase().includes(q) || inc.description.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || inc.status === statusFilter;
      const matchSeverity = severityFilter === 'All' || inc.severity === severityFilter;
      const matchZip = !zipFilter || inc.zip.includes(zipFilter);
      const matchDateFrom = !dateFrom || inc.date >= dateFrom;
      const matchDateTo = !dateTo || inc.date <= dateTo;
      return matchSearch && matchStatus && matchSeverity && matchZip && matchDateFrom && matchDateTo;
    });
  }, [incidents, search, statusFilter, severityFilter, zipFilter, dateFrom, dateTo]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortCol === 'date') return dir * (a.date + a.time).localeCompare(b.date + b.time);
      if (sortCol === 'severity') {
        const order = { Critical: 4, High: 3, Medium: 2, Low: 1 };
        return dir * (order[a.severity] - order[b.severity]);
      }
      return dir * String(a[sortCol]).localeCompare(String(b[sortCol]));
    });
  }, [filtered, sortCol, sortDir]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(col); setSortDir('desc'); }
    setPage(1);
  };

  const SortIcon = ({ col }) => {
    if (sortCol !== col) return <ChevronUp className="w-3 h-3 text-slate-655" />;
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3 text-cyan-400" /> : <ChevronDown className="w-3 h-3 text-cyan-400" />;
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-cyan-500/10 flex-shrink-0 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-white">Incident Ledger Console</h1>
            <p className="text-slate-400 text-xs mt-0.5 font-mono">{sorted.length} active database records</p>
          </div>
          <button
            onClick={() => setShowFilters(s => !s)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold border transition-all
              ${showFilters ? 'bg-cyan-500/10 border-cyan-500/35 text-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.1)]' : 'border-slate-800 text-slate-400 hover:border-cyan-500/20 hover:text-cyan-400'}`}
          >
            <Filter className="w-4 h-4" />
            Tactical Filters
            {(statusFilter !== 'All' || severityFilter !== 'All' || zipFilter || dateFrom || dateTo) && (
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_#22d3ee]" />
            )}
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/50" />
          <input
            type="text"
            placeholder="Query telemetry database by ID, category, coordinates, details..."
            className="form-input pl-10 py-2.5"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1 animate-fade-in bg-slate-900/40 p-3 rounded-lg border border-cyan-500/10">
            <div>
              <label className="text-cyan-400/80 text-[10px] font-mono uppercase mb-1 block font-bold">Investigation Status</label>
              <select className="form-input py-2 text-sm" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-cyan-400/80 text-[10px] font-mono uppercase mb-1 block font-bold">Threat Severity</label>
              <select className="form-input py-2 text-sm" value={severityFilter} onChange={e => { setSeverityFilter(e.target.value); setPage(1); }}>
                {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-cyan-400/80 text-[10px] font-mono uppercase mb-1 block font-bold">ZIP Sector</label>
              <input
                type="text" className="form-input py-2 text-sm" placeholder="ZIP" maxLength={5}
                value={zipFilter} onChange={e => { setZipFilter(e.target.value); setPage(1); }}
              />
            </div>
            <div>
              <label className="text-cyan-400/80 text-[10px] font-mono uppercase mb-1 block font-bold">Date Range</label>
              <div className="flex gap-1">
                <input type="date" className="form-input py-2 text-xs flex-1" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }} />
                <input type="date" className="form-input py-2 text-xs flex-1" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="data-table w-full">
          <thead className="sticky top-0 bg-[#051424] z-10">
            <tr>
              {[
                { label: 'Incident ID', col: 'id' },
                { label: 'Category ID', col: 'category' },
                { label: 'Division', col: 'type' },
                { label: 'Date/Time stamp', col: 'date' },
                { label: 'Threat Index', col: 'severity' },
                { label: 'Status', col: 'status' },
                { label: 'Responder Unit', col: 'unit' },
                { label: 'Geoloc Location', col: null },
              ].map(({ label, col }) => (
                <th key={label} className={col ? 'cursor-pointer hover:text-cyan-400 transition-colors' : ''} onClick={() => col && toggleSort(col)}>
                  <div className="flex items-center gap-1 font-mono">
                    {label}
                    {col && <SortIcon col={col} />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.map(inc => (
              <tr
                key={inc.id}
                onClick={() => setSelected(inc)}
                className="cursor-pointer transition-colors"
              >
                <td>
                  <span className="font-mono text-cyan-400 font-bold text-xs">{inc.id}</span>
                </td>
                <td className="font-semibold text-white">{inc.category}</td>
                <td>
                  <span className="text-slate-300 text-xs">{inc.type}</span>
                </td>
                <td>
                  <div className="font-mono text-xs text-slate-300">{inc.date}</div>
                  <div className="font-mono text-[10px] text-slate-500">{inc.time}</div>
                </td>
                <td>
                  <span className={`badge ${SEVERITY_BADGE[inc.severity]}`}>{inc.severity}</span>
                </td>
                <td>
                  <span className={`text-xs font-bold ${STATUS_COLOR[inc.status] || 'text-slate-400'}`}>{inc.status}</span>
                </td>
                <td>
                  <span className="text-slate-400 text-xs font-mono">{inc.unit}</span>
                </td>
                <td>
                  <div className="flex items-center gap-1 max-w-xs">
                    <MapPin className="w-3 h-3 text-cyan-500/60 flex-shrink-0" />
                    <span className="text-slate-400 text-xs truncate">{inc.location.split('—')[0]}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {paginated.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500">
            <Search className="w-10 h-10 mb-3 opacity-40 text-cyan-400" />
            <div className="font-semibold text-sm">Zero matching records found</div>
            <div className="text-xs mt-1">Adjust search strings or filter options.</div>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-cyan-500/10 flex-shrink-0">
        <div className="text-slate-400 text-xs font-mono">
          Page {page} of {totalPages} • {sorted.length} elements logged
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setPage(p => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:border-cyan-500/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
            return (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg text-xs font-mono border transition-all
                  ${page === p ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.15)]' : 'border-slate-800 text-slate-450 hover:border-cyan-500/20 hover:text-cyan-400'}`}
              >
                {p}
              </button>
            );
          })}
          <button
            onClick={() => setPage(p => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:border-cyan-500/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Incident Detail Slide Panel */}
      <SlidePanel
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.category}
        subtitle={selected ? `${selected.id} • ${selected.date} ${selected.time} • ZIP ${selected.zip}` : ''}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex gap-3 flex-wrap">
              <span className={`badge ${SEVERITY_BADGE[selected.severity]} px-3 py-1 font-bold`}>{selected.severity}</span>
              <span className={`text-xs font-bold ${STATUS_COLOR[selected.status] || 'text-slate-450'}`}>{selected.status}</span>
            </div>

            <div className="panel rounded-xl p-4 shadow-xl">
              <div className="text-cyan-400/80 text-[10px] font-mono uppercase tracking-widest mb-2 font-bold">Location Geocode</div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span className="text-white text-sm">{selected.location}</span>
              </div>
            </div>

            <div>
              <div className="text-cyan-400/80 text-[10px] font-mono uppercase tracking-widest mb-2 font-bold">Forensic Description</div>
              <p className="text-slate-100 text-sm leading-relaxed bg-[#051424]/90 rounded-xl p-4 border border-cyan-500/10 shadow-inner">
                {selected.description}
              </p>
            </div>

            <div className="panel rounded-xl p-4 shadow-xl">
              <div className="text-cyan-400/80 text-[10px] font-mono uppercase tracking-widest mb-2 font-bold">
                <Shield className="w-3.5 h-3.5 inline mr-1 text-cyan-400" />Responding Division Unit
              </div>
              <div className="text-white text-sm font-semibold">{selected.unit}</div>
            </div>

            <div>
              <div className="text-cyan-400/80 text-[10px] font-mono uppercase tracking-widest mb-3 flex items-center gap-1 font-bold">
                <MessageCircle className="w-3.5 h-3.5 text-cyan-400" />Investigation updates
              </div>
              <div className="space-y-3">
                {selected.notes?.map((note, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex-shrink-0 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee] mt-1.5" />
                    <div className="text-slate-200 text-sm leading-relaxed">{note}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel rounded-xl p-4 shadow-xl">
              <div className="text-cyan-400/80 text-[10px] font-mono uppercase tracking-widest mb-2 font-bold">Reporter Node</div>
              <div className="text-slate-300 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                {selected.anonymous ? '🔒 Anonymous Informant Key Protection' : selected.contact || 'Registered user key on file'}
              </div>
            </div>
          </div>
        )}
      </SlidePanel>
    </div>
  );
}
