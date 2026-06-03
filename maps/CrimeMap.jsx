// ============================================================
// components/maps/CrimeMap.jsx — Real Leaflet Interactive Map
// Uses OpenStreetMap tiles (no API key required)
// ============================================================
import { useEffect, useRef, useState } from 'react';

const SEVERITY_COLORS = {
  CRITICAL: '#ef4444',
  HIGH: '#f59e0b',
  MEDIUM: '#3b82f6',
  LOW: '#22c55e',
};

export default function CrimeMap({ incidents = [], height = '100%', onMarkerClick, layerMode = 'markers', userLocation = null }) {
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersRef = useRef([]);
  const heatLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    // Dynamically import Leaflet (avoids SSR issues)
    import('leaflet').then(L => {
      // Fix Leaflet default icon paths (Vite issue)
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });

      const map = L.map(mapRef.current, {
        center: [20.5937, 78.9629], // India center
        zoom: 5,
        zoomControl: true, // Native zoom controls in top-left
        attributionControl: true,
      });

      // OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
      }).addTo(map);

      // Dark overlay for better aesthetic
      L.tileLayer('https://{s.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '© <a href="https://carto.com/">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19,
        opacity: 0.85,
      }).addTo(map);

      leafletMapRef.current = map;
      setMapReady(true);
    });

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        setMapReady(false);
      }
    };
  }, []);

  // Center map on user location if it changes
  useEffect(() => {
    if (leafletMapRef.current && userLocation) {
      leafletMapRef.current.setView(userLocation, 13, { animate: true });
    }
  }, [userLocation]);

  // Update markers when incidents change
  useEffect(() => {
    if (!mapReady || !leafletMapRef.current) return;

    import('leaflet').then(L => {
      const map = leafletMapRef.current;
      
      // Clear existing markers
      markersRef.current.forEach(m => map.removeLayer(m));
      markersRef.current = [];

      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current);
        heatLayerRef.current = null;
      }

      if (userMarkerRef.current) {
        map.removeLayer(userMarkerRef.current);
        userMarkerRef.current = null;
      }

      // Add markers
      if (layerMode === 'markers' || layerMode === 'both') {
        incidents.forEach(incident => {
          if (!incident.latitude || !incident.longitude) return;

          const color = SEVERITY_COLORS[incident.severity] || '#64748b';
          
          const icon = L.divIcon({
            html: `<div style="
              width: 12px; height: 12px; border-radius: 50%;
              background: ${color};
              border: 2px solid rgba(255,255,255,0.6);
              box-shadow: 0 0 8px ${color}80;
              cursor: pointer;
            "></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6],
            className: '',
          });

          const marker = L.marker([incident.latitude, incident.longitude], { icon })
            .addTo(map)
            .bindPopup(`
              <div style="font-family: 'Outfit', sans-serif; min-width: 220px;">
                <div style="font-size: 11px; color: #94a3b8; margin-bottom: 4px; font-family: monospace;">${incident.incidentId || incident.id}</div>
                <div style="font-weight: 700; font-size: 14px; color: #f1f5f9; margin-bottom: 6px;">${incident.title}</div>
                <div style="display: flex; gap: 6px; margin-bottom: 8px;">
                  <span style="background: ${color}20; color: ${color}; border: 1px solid ${color}40; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600;">${incident.severity}</span>
                  <span style="background: #1e293b; color: #94a3b8; padding: 2px 8px; border-radius: 999px; font-size: 11px;">${incident.status || 'PENDING'}</span>
                </div>
                <div style="color: #64748b; font-size: 12px;">📍 ${incident.locationName}</div>
                <div style="color: #64748b; font-size: 11px; margin-top: 2px;">🏷️ ${incident.category?.name || 'Unknown Category'}</div>
              </div>
            `, {
              className: 'leaflet-dark-popup',
              maxWidth: 280,
            });

          if (onMarkerClick) {
            marker.on('click', () => onMarkerClick(incident));
          }

          markersRef.current.push(marker);
        });
      }

      // Heatmap layer
      if ((layerMode === 'heatmap' || layerMode === 'both') && incidents.length > 0) {
        try {
          const heatData = incidents
            .filter(i => i.latitude && i.longitude)
            .map(i => [
              i.latitude, i.longitude,
              i.severity === 'CRITICAL' ? 1.0 : i.severity === 'HIGH' ? 0.75 : i.severity === 'MEDIUM' ? 0.5 : 0.25
            ]);

          if (window.L && window.L.heatLayer) {
            heatLayerRef.current = window.L.heatLayer(heatData, {
              radius: 25, blur: 15, maxZoom: 17, gradient: { 0.4: '#3b82f6', 0.65: '#f59e0b', 1: '#ef4444' }
            }).addTo(map);
          }
        } catch (e) {
          // Heatmap plugin not available, skip
        }
      }

      // Add user location marker
      if (userLocation) {
        const userIcon = L.divIcon({
          html: `<div style="
            width: 14px; height: 14px; border-radius: 50%;
            background: #22d3ee;
            border: 2px solid #ffffff;
            box-shadow: 0 0 10px #22d3ee;
            position: relative;
          ">
            <div class="user-ping"></div>
          </div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
          className: '',
        });

        const userMarker = L.marker(userLocation, { icon: userIcon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family: 'Outfit', sans-serif; min-width: 150px; text-align: center;">
              <strong style="color: #22d3ee; font-size: 13px;">Your Live Coordinates</strong>
              <div style="color: #94a3b8; font-size: 11px; margin-top: 3px;">Daily scan radius active</div>
            </div>
          `, { className: 'leaflet-dark-popup' });

        userMarkerRef.current = userMarker;
      }
    });
  }, [mapReady, incidents, layerMode, onMarkerClick, userLocation]);

  return (
    <div className="relative w-full" style={{ height }}>
      {/* Leaflet CSS */}
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"
      />

      {/* Map Container */}
      <div ref={mapRef} className="w-full h-full rounded-xl overflow-hidden animate-fade-in" />

      {/* Leaflet dark popup styles */}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(0.6); opacity: 0.8; }
          50% { transform: scale(1.2); opacity: 0.4; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        .user-ping {
          position: absolute;
          inset: -8px;
          border-radius: 50%;
          border: 2px solid #22d3ee;
          opacity: 0.8;
          animation: pulse 2s infinite;
        }
        .leaflet-dark-popup .leaflet-popup-content-wrapper {
          background: #0f172a;
          border: 1px solid #1e293b;
          border-radius: 12px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        }
        .leaflet-dark-popup .leaflet-popup-tip {
          background: #0f172a;
        }
        .leaflet-dark-popup .leaflet-popup-close-button {
          color: #64748b !important;
        }
        .leaflet-container {
          background: #020817;
        }
        .leaflet-attribution-flag { display: none !important; }
      `}</style>
    </div>
  );
}
