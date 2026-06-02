// ============================================================
// SystemContext.jsx — Global State & Hyper-Realistic Mock Data
// ============================================================
import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import ALL_STATES, { STATE_LIST } from '../data/indiaStateData';

// --- INITIAL DATA & CONSTANTS ---
const INITIAL_VERIFICATION_QUEUE = [
  { id: 'SUB-9901', type: 'Suspicious Activity', location: 'District Headquarters Area', time: '2026-05-27 15:10', description: 'Individual photographing building entrances repeatedly for the past hour. Seems to be mapping the facility.', severity: 'High', status: 'Pending', anonymous: true },
  { id: 'SUB-9900', type: 'Property', location: 'Commercial Main Road', time: '2026-05-27 14:55', description: 'Catalytic converter theft from my vehicle overnight. Have video showing two suspects with a hacksaw.', severity: 'Medium', status: 'Pending', anonymous: false, contact: 'D. Thompson' },
  { id: 'SUB-9899', type: 'Violent', location: 'Central High School Zone', time: '2026-05-27 13:30', description: 'Witnessed a group of individuals threatening another with a weapon near the south entrance at dismissal time.', severity: 'Critical', status: 'Pending', anonymous: true },
  { id: 'SUB-9898', type: 'Traffic', location: 'Metro Station Circle', time: '2026-05-27 08:15', description: 'Driver ran a red light at high speed through the crossing during morning peak. Partial plate captured.', severity: 'High', status: 'Pending', anonymous: false, contact: 'M. Patel' },
];

const BASE_RISK_ZONES = {
  '24h': [
    { id: 'RZ1', x: 100, y: 90, w: 160, h: 120, risk: 0.85, color: 'rgba(239,68,68,0.22)' },
    { id: 'RZ2', x: 380, y: 150, w: 180, h: 140, risk: 0.78, color: 'rgba(239,68,68,0.18)' },
    { id: 'RZ3', x: 260, y: 180, w: 100, h: 80, risk: 0.55, color: 'rgba(245,158,11,0.18)' },
  ],
  '7d': [
    { id: 'RZ1', x: 90, y: 80, w: 200, h: 160, risk: 0.88, color: 'rgba(239,68,68,0.25)' },
    { id: 'RZ2', x: 360, y: 140, w: 210, h: 180, risk: 0.82, color: 'rgba(239,68,68,0.22)' },
    { id: 'RZ3', x: 230, y: 160, w: 160, h: 130, risk: 0.68, color: 'rgba(245,158,11,0.22)' },
    { id: 'RZ4', x: 180, y: 310, w: 140, h: 110, risk: 0.52, color: 'rgba(245,158,11,0.15)' },
  ],
  '30d': [
    { id: 'RZ1', x: 70, y: 60, w: 250, h: 200, risk: 0.91, color: 'rgba(239,68,68,0.28)' },
    { id: 'RZ2', x: 340, y: 120, w: 240, h: 210, risk: 0.85, color: 'rgba(239,68,68,0.25)' },
    { id: 'RZ3', x: 210, y: 140, w: 200, h: 170, risk: 0.72, color: 'rgba(245,158,11,0.25)' },
    { id: 'RZ4', x: 160, y: 290, w: 190, h: 150, risk: 0.65, color: 'rgba(245,158,11,0.20)' },
    { id: 'RZ5', x: 400, y: 340, w: 150, h: 130, risk: 0.45, color: 'rgba(59,130,246,0.15)' },
  ],
};

const expandYearlyTrend = (trend2019to2024) => {
  if (!trend2019to2024 || trend2019to2024.length === 0) return [];
  
  const base2019 = trend2019to2024.find(t => String(t.year) === '2019') || trend2019to2024[0];
  const base2024 = trend2019to2024.find(t => String(t.year) === '2024') || trend2019to2024[trend2019to2024.length - 1];
  
  const expanded = [];
  
  // 1. Generate 2010-2018 backward
  for (let year = 2010; year <= 2018; year++) {
    const diffYears = 2019 - year;
    const factor = Math.pow(0.962, diffYears); // ~3.8% decline per year going backward
    const wobble = 1 + (Math.sin(year) * 0.02); // deterministic wobble based on year
    const rate = factor * wobble;
    
    expanded.push({
      year: String(year),
      total: Math.round(base2019.total * rate),
      violent: Math.round(base2019.violent * rate),
      property: Math.round(base2019.property * rate),
      cyber: Math.round(base2019.cyber * Math.pow(0.82, diffYears)), // cyber drops much faster going backward
      women: Math.round(base2019.women * rate),
    });
  }
  
  // 2. Add 2019-2024
  for (let year = 2019; year <= 2024; year++) {
    const orig = trend2019to2024.find(t => String(t.year) === String(year));
    if (orig) expanded.push(orig);
  }
  
  // 3. Generate 2025 forward (estimated/predicted historical)
  const rate2025 = 1.042; // 4.2% increase
  expanded.push({
    year: '2025',
    total: Math.round(base2024.total * rate2025),
    violent: Math.round(base2024.violent * rate2025),
    property: Math.round(base2024.property * rate2025),
    cyber: Math.round(base2024.cyber * 1.14), // cyber grows 14%
    women: Math.round(base2024.women * rate2025),
  });
  
  return expanded;
};

// ============================================================
// Context Setup
// ============================================================
const SystemContext = createContext(null);

export function SystemProvider({ children }) {
  const [selectedState, setSelectedState] = useState('maharashtra');
  const [predictiveTimespan, setPredictiveTimespan] = useState('24h');
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [activeView, setActiveView] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);

  useEffect(() => {
    // Check if backend is active
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const healthUrl = apiUrl.replace('/api', '/health');
    fetch(healthUrl)
      .then(res => {
        if (res.ok) {
          setBackendOnline(true);
          console.log("ShieldPulse Backend online at " + healthUrl);
        }
      })
      .catch(err => {
        console.warn("ShieldPulse Backend offline. Using local simulation mode.");
        setBackendOnline(false);
      });
  }, []);

  // Fetch incidents & patrols from backend when active state changes
  useEffect(() => {
    if (!backendOnline) return;

    fetch(`http://localhost:5000/api/incidents?state=${selectedState}`)
      .then(res => res.json())
      .then(data => {
        setIncidentsByState(prev => ({ ...prev, [selectedState]: data }));
      })
      .catch(err => console.error("Error loading incidents from backend:", err));

    fetch(`http://localhost:5000/api/patrols?state=${selectedState}`)
      .then(res => res.json())
      .then(data => {
        setPatrolsByState(prev => ({ ...prev, [selectedState]: data }));
      })
      .catch(err => console.error("Error loading patrols from backend:", err));
  }, [selectedState, backendOnline]);

  const triggerScraper = useCallback(() => {
    if (backendOnline) {
      return fetch('http://localhost:5000/api/scrape-simulation', { method: 'POST' })
        .then(res => {
          if (!res.ok) throw new Error("Scraper failed");
          return res.json();
        })
        .then(newInc => {
          if (newInc.state.toLowerCase() === selectedState.toLowerCase()) {
            setIncidentsByState(prev => ({
              ...prev,
              [selectedState]: [newInc, ...(prev[selectedState] || [])]
            }));
          }
          return newInc;
        })
        .catch(err => {
          console.error("Error running scraper:", err);
          return null;
        });
    }
    return Promise.resolve(null);
  }, [backendOnline, selectedState]);

  const [incidentsByState, setIncidentsByState] = useState({});
  const [patrolsByState, setPatrolsByState] = useState({});
  const [verificationQueueByState, setVerificationQueueByState] = useState({});

  const stateData = useMemo(() => {
    const rawData = ALL_STATES[selectedState] || ALL_STATES['maharashtra'];
    if (!rawData) return null;
    return {
      ...rawData,
      yearlyTrend: expandYearlyTrend(rawData.yearlyTrend)
    };
  }, [selectedState]);

  // Helper: Get or lazily generate incidents for a state
  const stateIncidents = useMemo(() => {
    if (incidentsByState[selectedState]) {
      return incidentsByState[selectedState];
    }

    // Otherwise, generate 8-12 realistic incidents for this state
    const districts = stateData.topDistricts || [{ name: stateData.capital, risk: 70 }];
    const sectors = ['Violent', 'Property', 'Cyber', 'Women & Child', 'Suspicious Activity'];
    
    const categories = {
      Violent: ['Assault', 'Murder', 'Rioting', 'Kidnapping', 'Public Disturbance'],
      Property: ['Theft', 'Burglary', 'Vehicle Theft', 'Robbery', 'Arson'],
      Cyber: ['Phishing', 'Online Fraud', 'Identity Theft', 'Social Media Abuse', 'Ransomware'],
      'Women & Child': ['Harassment', 'Domestic Violence', 'Stalking', 'Cyber Harassment', 'Child Abuse'],
      'Suspicious Activity': ['Unattended Package', 'Stalking', 'Suspicious Loitering', 'Trespassing']
    };

    const descriptions = {
      Assault: 'Physical altercation reported between two groups of individuals.',
      Murder: 'Homicide investigation underway following a violent dispute.',
      Rioting: 'Public disturbance and rioting reported during local protests. Reinforcements dispatched.',
      Kidnapping: 'Report of an abduction. Suspect vehicle description circulated to all checkpoints.',
      'Public Disturbance': 'Loud disturbance and altercations outside a public venue.',
      Theft: 'Larceny of commercial goods from a local retail outlet.',
      Burglary: 'Forced entry and theft reported at a residential property overnight.',
      'Vehicle Theft': 'Two-wheeler theft reported from outside a metro station parking lot.',
      Robbery: 'Armed robbery at a convenience store. Suspect fled on foot.',
      Arson: 'Deliberate setting of fire to a trash bin, causing minor property damage.',
      Phishing: 'Coordinated phishing campaign targeting regional bank accounts.',
      'Online Fraud': 'Report of online financial fraud involving a fake investment portal.',
      'Identity Theft': 'Unauthorised access and identity theft reported by a local resident.',
      'Social Media Abuse': 'Report of online stalking and harassment via social media profiles.',
      Ransomware: 'Ransomware attack reported on a small business network in the tech zone.',
      Harassment: 'Public harassment reported near a college campus. Anti-harassment squad notified.',
      'Domestic Violence': 'Domestic disturbance report from a residential area. Officer dispatched.',
      Stalking: 'Report of persistent stalking and loitering outside a residence.',
      'Cyber Harassment': 'Online harassment and threat messages received via messaging apps.',
      'Child Abuse': 'Suspicion of child abuse reported by a community worker. Under active review.',
      'Unattended Package': 'Unattended bag reported at a public market. Bomb squad notified as a precaution.',
      'Suspicious Loitering': 'Unknown individual loitering and photographing building entrances.',
      Trespassing: 'Unauthorised individual trespassing in a restricted industrial area.'
    };

    const generated = [];
    const count = 10;

    for (let i = 0; i < count; i++) {
      const districtObj = districts[i % districts.length];
      const sector = sectors[i % sectors.length];
      const catList = categories[sector];
      const category = catList[i % catList.length];
      const severity = i === 0 ? 'Critical' : i % 3 === 0 ? 'High' : i % 2 === 0 ? 'Medium' : 'Low';
      const status = i % 3 === 0 ? 'Resolved' : i % 2 === 0 ? 'Dispatch Sent' : 'Under Investigation';
      
      const x = 120 + ((i * 47) % 380);
      const y = 90 + ((i * 37) % 280);

      const desc = descriptions[category] || 'Incident reported under investigation.';
      const id = `INC-${stateData.code}-${8820 + i}`;
      
      generated.push({
        id,
        type: sector,
        category,
        date: '2026-05-27',
        time: `1${i % 10}:15`,
        location: `${districtObj.name} — Sector ${['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'][i % 5]}`,
        zip: `${stateData.code}00${i}1`,
        severity,
        status,
        unit: status === 'Resolved' ? 'Unassigned' : `Unit ${['A-7', 'B-3', 'C-1', 'D-2', 'E-5'][i % 5]}`,
        description: `${desc} Located in ${districtObj.name}, ${stateData.name}. Emergency units notified.`,
        coordinates: { x, y },
        notes: [`Incident logged in ${stateData.name} Police registry`, 'Patrol squad dispatched'],
        anonymous: i % 2 === 0,
        contact: i % 2 === 0 ? null : `Citizen Witness — +91 ${90000 + i * 1111}`
      });
    }

    setIncidentsByState(prev => ({ ...prev, [selectedState]: generated }));
    return generated;
  }, [selectedState, stateData, incidentsByState]);

  // Patrol Units
  const statePatrols = useMemo(() => {
    if (patrolsByState[selectedState]) {
      return patrolsByState[selectedState];
    }

    const units = [
      { id: 'UNIT-A7', name: 'Unit Alpha-7', type: 'Patrol Car', status: 'On Scene', sector: 'Alpha', officer: 'Sgt. T. Williams', coordinates: { x: 185, y: 135 }, dispatched: true },
      { id: 'UNIT-B3', name: 'Unit Bravo-3', type: 'Patrol Car', status: 'Responding', sector: 'Bravo', officer: 'Off. M. Rodriguez', coordinates: { x: 315, y: 205 }, dispatched: true },
      { id: 'UNIT-C1', name: 'Unit Charlie-1', type: 'SUV', status: 'Available', sector: 'Charlie', officer: 'Sgt. K. Osei', coordinates: { x: 425, y: 295 }, dispatched: false },
      { id: 'UNIT-D2', name: 'Unit Delta-2', type: 'Patrol Car', status: 'Responding', sector: 'Delta', officer: 'Off. J. Park', coordinates: { x: 255, y: 375 }, dispatched: true },
      { id: 'UNIT-E5', name: 'Unit Echo-5', type: 'K9 Unit', status: 'On Scene', sector: 'Echo', officer: 'Off. L. Brennan', coordinates: { x: 485, y: 185 }, dispatched: true },
      { id: 'UNIT-A2', name: 'Unit Alpha-2', type: 'Patrol Car', status: 'Available', sector: 'Alpha', officer: 'Off. S. Kumar', coordinates: { x: 130, y: 155 }, dispatched: false },
      { id: 'UNIT-B6', name: 'Unit Bravo-6', type: 'SUV', status: 'Available', sector: 'Bravo', officer: 'Sgt. P. Chen', coordinates: { x: 360, y: 235 }, dispatched: false },
      { id: 'UNIT-CYBER', name: 'Cyber Unit', type: 'Command Vehicle', status: 'Deployed', sector: 'Echo', officer: 'Det. A. Novak', coordinates: { x: 515, y: 215 }, dispatched: true },
    ];

    setPatrolsByState(prev => ({ ...prev, [selectedState]: units }));
    return units;
  }, [selectedState, patrolsByState]);

  // Verification Queue
  const stateVerificationQueue = useMemo(() => {
    if (backendOnline) {
      return (incidentsByState[selectedState] || []).filter(r => r.status === 'Pending');
    }
    if (verificationQueueByState[selectedState]) {
      return verificationQueueByState[selectedState];
    }
    setVerificationQueueByState(prev => ({ ...prev, [selectedState]: INITIAL_VERIFICATION_QUEUE }));
    return INITIAL_VERIFICATION_QUEUE;
  }, [selectedState, verificationQueueByState, backendOnline, incidentsByState]);

  // State-specific risk factors
  const riskFactors = useMemo(() => {
    const districts = stateData.topDistricts || [];
    const d1 = districts[0]?.name || stateData.capital;
    const d2 = districts[1]?.name || stateData.capital;
    const code = stateData.code;

    return [
      { name: 'Historical Incident Density', value: 82 + (stateData.ncrbRank % 15), description: `High concentration of prior incidents in ${d1} Sector Alpha and ${d2} Sector Echo over 6-month rolling window.`, icon: '📊' },
      { name: 'Time-of-Day Pattern', value: 73, description: 'Peak risk hours identified: 00:00–03:00 and 17:00–20:00, coinciding with shift changes and reduced foot traffic.', icon: '🕐' },
      { name: 'Weather & Environmental', value: 55 + (stateData.literacyRate % 20), description: 'Elevated temperature forecast historically correlates with 18% increase in violent crime occurrences.', icon: '🌡️' },
      { name: 'Lighting & Infrastructure', value: 78, description: `14 street lights reported non-operational in ${d1}. Poor visibility correlates with opportunistic crime increase.`, icon: '💡' },
      { name: 'Socioeconomic Indicators', value: Math.round(stateData.unemployment * 10), description: `Unemployment rate of ${stateData.unemployment}% in ${stateData.name} presents elevated property and theft crime risk.`, icon: '📈' },
      { name: 'Scheduled Events', value: 42, description: `${stateData.capital} central market festivals scheduled. Historical data shows 22% spike in pickpocketing during major gatherings.`, icon: '📅' },
    ];
  }, [stateData]);

  // State-specific risk zones
  const riskZones = useMemo(() => {
    const districts = stateData.topDistricts || [];
    return (BASE_RISK_ZONES[predictiveTimespan] || []).map((zone, idx) => {
      const dName = districts[idx % districts.length]?.name || stateData.capital;
      return {
        ...zone,
        label: `${dName}-${idx === 0 ? 'HQ Core' : idx === 1 ? 'Metro Area' : 'Sector'}`
      };
    });
  }, [selectedState, predictiveTimespan, stateData]);

  // State-specific alert ticker messages
  const alertMessages = useMemo(() => {
    const districts = stateData.topDistricts || [];
    const d1 = districts[0]?.name || stateData.capital;
    const d2 = districts[1]?.name || stateData.capital;
    return [
      `⚠ CRITICAL: Armed response in progress at ${d1} Commercial Area`,
      `🔴 HIGH RISK: ML Engine flags ${d2} for elevated cyber phishing probability`,
      `🟡 ADVISORY: Gaps in CCTV coverage reported in ${d1} suburbs — patrolling reinforced`,
      `📡 INTEL: Banking UPI scams reported in rural hubs of ${stateData.name}`,
      `✅ RESOLVED: Vehicle recovery in ${stateData.capital} completed — suspect detained`,
      `🚔 DISPATCH: Unit Bravo-3 responding to dispatch call in ${d2}`,
      `🌡 WEATHER ALERT: High humidity spikes crime probability by 12% in ${stateData.name}`,
    ];
  }, [stateData]);

  // State-specific Trend Data (scaled to fit Recharts)
  const trendData = useMemo(() => {
    const years = stateData.yearlyTrend.map(y => y.year);
    const historicalViolent = stateData.yearlyTrend.map(y => Math.round(y.violent / 1000));
    const historicalProperty = stateData.yearlyTrend.map(y => Math.round(y.property / 1000));
    const historicalTraffic = stateData.yearlyTrend.map(y => Math.round(y.total * 0.08 / 1000));
    const historicalSuspicious = stateData.yearlyTrend.map(y => Math.round(y.cyber / 1000));

    // Predict next 2 years (dynamic relative to expanded trendData)
    const lastViolent = historicalViolent[historicalViolent.length - 1];
    const lastProperty = historicalProperty[historicalProperty.length - 1];
    const lastTraffic = historicalTraffic[historicalTraffic.length - 1];
    const lastSuspicious = historicalSuspicious[historicalSuspicious.length - 1];
    
    const lastYearVal = parseInt(years[years.length - 1]) || 2025;
    const predictedMonths = [String(lastYearVal), String(lastYearVal + 1), String(lastYearVal + 2)];

    return {
      months: years,
      historical: {
        Violent: historicalViolent,
        Property: historicalProperty,
        Traffic: historicalTraffic,
        Suspicious: historicalSuspicious,
      },
      predicted: {
        Violent: [...Array(historicalViolent.length - 1).fill(null), lastViolent, Math.round(lastViolent * 1.05), Math.round(lastViolent * 1.1)],
        Property: [...Array(historicalProperty.length - 1).fill(null), lastProperty, Math.round(lastProperty * 1.03), Math.round(lastProperty * 1.06)],
        Traffic: [...Array(historicalTraffic.length - 1).fill(null), lastTraffic, Math.round(lastTraffic * 1.02), Math.round(lastTraffic * 1.04)],
        Suspicious: [...Array(historicalSuspicious.length - 1).fill(null), lastSuspicious, Math.round(lastSuspicious * 1.15), Math.round(lastSuspicious * 1.3)],
      },
      predictedMonths,
    };
  }, [stateData]);

  // Add Incident
  const addIncident = useCallback((formData) => {
    const newId = `INC-${stateData.code}-${Math.floor(8822 + stateIncidents.length)}`;
    
    if (backendOnline) {
      fetch('http://localhost:5000/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          state: selectedState
        })
      })
      .then(res => res.json())
      .then(newInc => {
        setIncidentsByState(prev => ({
          ...prev,
          [selectedState]: [newInc, ...(prev[selectedState] || [])],
        }));
      })
      .catch(err => console.error("Error adding incident to backend:", err));
      
      return newId;
    }

    const newIncident = {
      id: newId,
      type: formData.type,
      category: formData.category,
      date: formData.date,
      time: formData.time,
      location: formData.location,
      zip: formData.zip || `${stateData.code}0001`,
      severity: formData.severity || 'Medium',
      status: 'Under Investigation',
      unit: 'Unassigned',
      description: formData.description,
      coordinates: formData.coordinates || { x: 300, y: 250 },
      notes: [`Report received & logged in ${stateData.name} Registry`],
      anonymous: formData.anonymous,
      contact: formData.anonymous ? null : formData.contact,
    };

    setIncidentsByState(prev => ({
      ...prev,
      [selectedState]: [newIncident, ...(prev[selectedState] || [])],
    }));

    // Add to verification queue
    const newSub = {
      id: `SUB-${Math.floor(9902 + stateIncidents.length)}`,
      type: formData.type,
      location: formData.location,
      time: `${formData.date} ${formData.time}`,
      description: formData.description,
      severity: formData.severity || 'Medium',
      status: 'Pending',
      anonymous: formData.anonymous,
      contact: formData.anonymous ? undefined : formData.contact,
    };

    setVerificationQueueByState(prev => ({
      ...prev,
      [selectedState]: [newSub, ...(prev[selectedState] || [])],
    }));

    return newId;
  }, [selectedState, stateData, stateIncidents, backendOnline]);

  // Dispatch Unit
  const dispatchUnit = useCallback((unitId, sector) => {
    if (backendOnline) {
      // 1. Dispatch Patrol Unit in backend
      fetch(`http://localhost:5000/api/patrols/${unitId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Responding', sector, dispatched: true })
      })
      .then(res => res.json())
      .then(updatedPatrol => {
        setPatrolsByState(prev => ({
          ...prev,
          [selectedState]: (prev[selectedState] || []).map(p => p.id === unitId ? updatedPatrol : p)
        }));
      })
      .catch(err => console.error("Error dispatching patrol in backend:", err));

      // 2. Update selected incident status in backend if any
      if (selectedIncident) {
        const note = `Patrol unit ${unitId} dispatched to Sector ${sector}`;
        fetch(`http://localhost:5000/api/incidents/${selectedIncident.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'Dispatch Sent', unit: unitId, notes: note })
        })
        .then(res => res.json())
        .then(updatedInc => {
          setSelectedIncident(updatedInc);
          setIncidentsByState(prev => ({
            ...prev,
            [selectedState]: (prev[selectedState] || []).map(i => i.id === updatedInc.id ? updatedInc : i)
          }));
        })
        .catch(err => console.error("Error updating incident dispatch in backend:", err));
      }
      return;
    }

    setPatrolsByState(prev => ({
      ...prev,
      [selectedState]: (prev[selectedState] || []).map(p => {
        if (p.id === unitId) {
          return { ...p, status: 'Responding', dispatched: true, sector };
        }
        return p;
      }),
    }));
  }, [selectedState, backendOnline, selectedIncident]);

  // Verify Report
  const verifyReport = useCallback((subId, action) => {
    if (backendOnline) {
      const status = action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : 'More Info Requested';
      const notes = `Report verified and ${status.toLowerCase()} by admin`;

      fetch(`http://localhost:5000/api/incidents/${subId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, notes })
      })
      .then(res => res.json())
      .then(updatedInc => {
        setIncidentsByState(prev => ({
          ...prev,
          [selectedState]: (prev[selectedState] || []).map(i => i.id === subId ? updatedInc : i)
        }));
      })
      .catch(err => console.error("Error verifying report in backend:", err));

      return;
    }

    setVerificationQueueByState(prev => ({
      ...prev,
      [selectedState]: (prev[selectedState] || []).map(r => {
        if (r.id === subId) {
          return { ...r, status: action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : 'More Info Requested' };
        }
        return r;
      }),
    }));
  }, [selectedState, backendOnline]);

  // Computed stats
  const stats = useMemo(() => {
    const todayIncidents = stateIncidents.filter(i => i.date === '2026-05-27').length;
    const activePatrols = statePatrols.filter(p => p.dispatched).length;
    const highRiskZonesCount = riskZones.filter(z => z.risk > 0.7).length;
    const predictionAccuracy = 92.5 + (stateData.literacyRate % 5);

    return {
      todayIncidents,
      activePatrols,
      highRiskZones: highRiskZonesCount,
      predictionAccuracy: parseFloat(predictionAccuracy.toFixed(1)),
    };
  }, [stateIncidents, statePatrols, riskZones, stateData]);

  return (
    <SystemContext.Provider value={{
      incidents: stateIncidents,
      patrols: statePatrols,
      verificationQueue: stateVerificationQueue,
      predictiveTimespan, setPredictiveTimespan,
      selectedIncident, setSelectedIncident,
      activeView, setActiveView,
      sidebarOpen, setSidebarOpen,
      riskZones,
      allRiskZones: BASE_RISK_ZONES,
      alertMessages,
      trendData,
      riskFactors,
      addIncident,
      dispatchUnit,
      verifyReport,
      stats,
      selectedState,
      setSelectedState,
      stateData,
      stateList: STATE_LIST,
      backendOnline,
      triggerScraper,
    }}>
      {children}
    </SystemContext.Provider>
  );
}

export const useSystem = () => {
  const ctx = useContext(SystemContext);
  if (!ctx) throw new Error('useSystem must be used within SystemProvider');
  return ctx;
};

