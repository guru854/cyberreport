// ============================================================
// TacticalMap.jsx — Interactive SVG Tactical Grid Map
// ============================================================
import { useState, useRef } from 'react';
import { MapPin, Crosshair, Layers, Radio } from 'lucide-react';
import { useSystem } from '../context/SystemContext';

const SECTOR_BOUNDARIES = [
  { id: 'alpha', label: 'SECTOR α', x: 70, y: 60, w: 220, h: 190, stroke: 'rgba(59,130,246,0.15)' },
  { id: 'bravo', label: 'SECTOR β', x: 295, y: 100, w: 180, h: 180, stroke: 'rgba(59,130,246,0.15)' },
  { id: 'charlie', label: 'SECTOR γ', x: 360, y: 230, w: 200, h: 160, stroke: 'rgba(59,130,246,0.15)' },
  { id: 'delta', label: 'SECTOR δ', x: 140, y: 270, w: 190, h: 170, stroke: 'rgba(59,130,246,0.15)' },
  { id: 'echo', label: 'SECTOR ε', x: 430, y: 110, w: 160, h: 200, stroke: 'rgba(59,130,246,0.15)' },
];

const ROAD_PATHS = [
  'M80,250 L600,250',
  'M300,50 L300,450',
  'M80,150 L600,380',
  'M80,350 L500,120',
  'M200,50 L200,450',
  'M450,50 L450,450',
  'M80,180 L600,180',
  'M80,320 L600,320',
];

function getSeverityColor(severity) {
  const map = { Critical: '#ef4444', High: '#f59e0b', Medium: '#60a5fa', Low: '#34d399' };
  return map[severity] || '#94a3b8';
}

function getTypeSymbol(type) {
  const map = { Violent: '!', Property: 'P', Traffic: 'T', 'Suspicious Activity': '?', Cyber: 'C' };
  return map[type] || '•';
}

export default function TacticalMap({ interactive = false, onLocationSelect, selectedCoords }) {
  const { incidents, patrols, riskZones, setSelectedIncident } = useSystem();
  const [hoveredPin, setHoveredPin] = useState(null);
  const [showLayers, setShowLayers] = useState({ heatmap: true, incidents: true, patrols: true });
  const svgRef = useRef(null);

  const handleSvgClick = (e) => {
    if (!interactive) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 620 / rect.width;
    const scaleY = 480 / rect.height;
    const x = Math.round((e.clientX - rect.left) * scaleX);
    const y = Math.round((e.clientY - rect.top) * scaleY);
    onLocationSelect?.({ x, y });
  };

  return (
    <div className="relative w-full h-full bg-slate-950 rounded-xl overflow-hidden select-none">
      {/* Map Controls */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
        <div className="panel rounded-lg p-2 flex flex-col gap-1">
          {[
            { key: 'heatmap', label: 'Risk Zones', color: 'text-red-400' },
            { key: 'incidents', label: 'Incidents', color: 'text-amber-400' },
            { key: 'patrols', label: 'Patrols', color: 'text-emerald-400' },
          ].map(layer => (
            <button
              key={layer.key}
              onClick={() => setShowLayers(prev => ({ ...prev, [layer.key]: !prev[layer.key] }))}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-mono transition-all
                ${showLayers[layer.key] ? layer.color + ' bg-slate-800' : 'text-slate-600'}`}
            >
              <Layers className="w-3 h-3" />
              {layer.label}
            </button>
          ))}
        </div>
      </div>

      {/* Coordinates display */}
      <div className="absolute bottom-3 left-3 z-10 font-mono text-[10px] text-slate-600 bg-slate-950/80 px-2 py-1 rounded">
        <Radio className="w-3 h-3 inline mr-1 text-emerald-500" />
        TACTICAL GRID v2.4 • {interactive ? 'CLICK TO MARK LOCATION' : 'LIVE FEED ACTIVE'}
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 620 480"
        className={`w-full h-full ${interactive ? 'cursor-crosshair' : 'cursor-default'}`}
        onClick={handleSvgClick}
      >
        <defs>
          {/* Grid pattern */}
          <pattern id="smallGrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(59,130,246,0.04)" strokeWidth="0.5"/>
          </pattern>
          <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <rect width="50" height="50" fill="url(#smallGrid)"/>
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(59,130,246,0.08)" strokeWidth="0.5"/>
          </pattern>

          {/* Radial gradient for glow effects */}
          <radialGradient id="redGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(239,68,68,0.3)" />
            <stop offset="100%" stopColor="rgba(239,68,68,0)" />
          </radialGradient>
          <radialGradient id="amberGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(245,158,11,0.3)" />
            <stop offset="100%" stopColor="rgba(245,158,11,0)" />
          </radialGradient>
          <radialGradient id="blueGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(59,130,246,0.2)" />
            <stop offset="100%" stopColor="rgba(59,130,246,0)" />
          </radialGradient>

          {/* Scan line gradient */}
          <linearGradient id="scanGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="50%" stopColor="rgba(59,130,246,0.5)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>

          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* Background */}
        <rect width="620" height="480" fill="#020817" />
        <rect width="620" height="480" fill="url(#grid)" />

        {/* Sector boundaries */}
        {SECTOR_BOUNDARIES.map(sec => (
          <g key={sec.id}>
            <rect
              x={sec.x} y={sec.y} width={sec.w} height={sec.h}
              fill="rgba(15,23,42,0.4)"
              stroke={sec.stroke}
              strokeWidth="1"
              strokeDasharray="4 4"
              rx="4"
            />
            <text x={sec.x + 8} y={sec.y + 16} className="sector-label" fontSize="8"
              fill="rgba(71,85,105,0.6)" fontFamily="JetBrains Mono, monospace" letterSpacing="2">
              {sec.label}
            </text>
          </g>
        ))}

        {/* Road network */}
        {ROAD_PATHS.map((d, i) => (
          <path key={i} d={d} stroke="rgba(30,41,59,0.9)" strokeWidth="4" fill="none" />
        ))}
        {ROAD_PATHS.map((d, i) => (
          <path key={`line-${i}`} d={d} stroke="rgba(51,65,85,0.5)" strokeWidth="0.5" fill="none" />
        ))}

        {/* Risk Heatmap Zones */}
        {showLayers.heatmap && riskZones.map(zone => (
          <g key={zone.id}>
            <rect
              x={zone.x} y={zone.y} width={zone.w} height={zone.h}
              fill={zone.color}
              stroke={zone.color.replace('0.', '0.5').replace('rgba(', 'rgba(').replace(', 0.', ',0.')}
              strokeWidth="1"
              rx="6"
            />
            <text
              x={zone.x + zone.w / 2}
              y={zone.y + zone.h / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="7"
              fill="rgba(255,255,255,0.4)"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1"
            >
              RISK {Math.round(zone.risk * 100)}%
            </text>
          </g>
        ))}

        {/* Patrol units */}
        {showLayers.patrols && patrols.map(patrol => (
          <g key={patrol.id} transform={`translate(${patrol.coordinates.x},${patrol.coordinates.y})`}>
            <circle r="10" fill="rgba(16,185,129,0.15)" stroke="rgba(16,185,129,0.5)" strokeWidth="1" />
            <circle r="4" fill={patrol.dispatched ? '#10b981' : '#475569'} filter="url(#glow)" />
            <text y="18" textAnchor="middle" fontSize="6" fill="rgba(16,185,129,0.7)" fontFamily="JetBrains Mono, monospace">
              {patrol.id.replace('UNIT-', '')}
            </text>
          </g>
        ))}

        {/* Incident pins */}
        {showLayers.incidents && incidents.slice(0, 12).map(inc => {
          const isHovered = hoveredPin === inc.id;
          const color = getSeverityColor(inc.severity);
          const symbol = getTypeSymbol(inc.type);

          return (
            <g
              key={inc.id}
              transform={`translate(${inc.coordinates.x},${inc.coordinates.y})`}
              onMouseEnter={() => setHoveredPin(inc.id)}
              onMouseLeave={() => setHoveredPin(null)}
              onClick={(e) => { e.stopPropagation(); setSelectedIncident(inc); }}
              style={{ cursor: 'pointer' }}
            >
              {/* Outer pulse ring */}
              <circle r="16" fill={`${color}15`}>
                <animate attributeName="r" values="12;20;12" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" />
              </circle>
              {/* Middle ring */}
              <circle r="10" fill={`${color}20`} stroke={`${color}60`} strokeWidth="1" />
              {/* Core */}
              <circle r="6" fill={color} filter="url(#glow)" />
              {/* Symbol */}
              <text textAnchor="middle" dominantBaseline="middle" fontSize="5.5" fill="white" fontWeight="bold" fontFamily="JetBrains Mono, monospace">
                {symbol}
              </text>

              {/* Hover tooltip */}
              {isHovered && (
                <g>
                  <rect x="-60" y="-52" width="120" height="40" rx="4" fill="rgba(15,23,42,0.95)" stroke="rgba(51,65,85,0.8)" strokeWidth="1" />
                  <text x="0" y="-37" textAnchor="middle" fontSize="7" fill="white" fontWeight="bold" fontFamily="Outfit, sans-serif">
                    {inc.id}
                  </text>
                  <text x="0" y="-27" textAnchor="middle" fontSize="6" fill="rgba(148,163,184,0.8)" fontFamily="Outfit, sans-serif">
                    {inc.category}
                  </text>
                  <text x="0" y="-18" textAnchor="middle" fontSize="6" fill={color} fontFamily="JetBrains Mono, monospace">
                    {inc.severity} • {inc.status}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Interactive location marker */}
        {interactive && selectedCoords && (
          <g transform={`translate(${selectedCoords.x},${selectedCoords.y})`}>
            <circle r="16" fill="rgba(59,130,246,0.2)" stroke="rgba(59,130,246,0.6)" strokeWidth="1" strokeDasharray="3 3">
              <animate attributeName="r" values="12;20;12" dur="1.5s" repeatCount="indefinite" />
            </circle>
            <circle r="6" fill="#3b82f6" filter="url(#glow)" />
            <line x1="-12" y1="0" x2="12" y2="0" stroke="rgba(59,130,246,0.5)" strokeWidth="1" />
            <line x1="0" y1="-12" x2="0" y2="12" stroke="rgba(59,130,246,0.5)" strokeWidth="1" />
          </g>
        )}

        {/* Scan line animation */}
        <rect
          x="0" y="0" width="620" height="2"
          fill="url(#scanGrad)"
          opacity="0.6"
        >
          <animate attributeName="y" values="-2;482;-2" dur="5s" repeatCount="indefinite" />
        </rect>

        {/* Corner decorations */}
        {[
          { x: 10, y: 10 },
          { x: 610, y: 10 },
          { x: 10, y: 470 },
          { x: 610, y: 470 },
        ].map((corner, i) => (
          <g key={i}>
            <rect x={corner.x - 5} y={corner.y - 5} width={10} height={1} fill="rgba(59,130,246,0.4)" />
            <rect x={corner.x - 5} y={corner.y - 5} width={1} height={10} fill="rgba(59,130,246,0.4)" />
          </g>
        ))}

        {/* Compass indicator */}
        <g transform="translate(585, 445)">
          <circle r="12" fill="rgba(15,23,42,0.8)" stroke="rgba(51,65,85,0.6)" strokeWidth="1" />
          <text textAnchor="middle" y="-4" fontSize="5" fill="rgba(59,130,246,0.8)" fontFamily="JetBrains Mono, monospace">N</text>
          <line x1="0" y1="-8" x2="0" y2="-2" stroke="rgba(59,130,246,0.6)" strokeWidth="1" />
          <line x1="0" y1="2" x2="0" y2="8" stroke="rgba(100,116,139,0.5)" strokeWidth="1" />
          <line x1="-8" y1="0" x2="-2" y2="0" stroke="rgba(100,116,139,0.5)" strokeWidth="1" />
          <line x1="2" y1="0" x2="8" y2="0" stroke="rgba(100,116,139,0.5)" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}
