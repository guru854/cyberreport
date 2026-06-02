// ============================================================
// db.js — Simple File-based JSON Database for ShieldPulse
// ============================================================
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'db.json');

// --- SEED DATA ---
const INITIAL_PATROL_UNITS = [
  // Maharashtra
  { id: 'UNIT-MH-A7', name: 'Unit Alpha-7', type: 'Patrol Car', status: 'On Scene', sector: 'Alpha', officer: 'Sgt. T. Williams', coordinates: { x: 185, y: 135 }, dispatched: true, state: 'maharashtra' },
  { id: 'UNIT-MH-B3', name: 'Unit Bravo-3', type: 'Patrol Car', status: 'Responding', sector: 'Bravo', officer: 'Off. M. Rodriguez', coordinates: { x: 315, y: 205 }, dispatched: true, state: 'maharashtra' },
  { id: 'UNIT-MH-C1', name: 'Unit Charlie-1', type: 'SUV', status: 'Available', sector: 'Charlie', officer: 'Sgt. K. Osei', coordinates: { x: 425, y: 295 }, dispatched: false, state: 'maharashtra' },
  { id: 'UNIT-MH-D2', name: 'Unit Delta-2', type: 'Patrol Car', status: 'Responding', sector: 'Delta', officer: 'Off. J. Park', coordinates: { x: 255, y: 375 }, dispatched: true, state: 'maharashtra' },
  { id: 'UNIT-MH-E5', name: 'Unit Echo-5', type: 'K9 Unit', status: 'On Scene', sector: 'Echo', officer: 'Off. L. Brennan', coordinates: { x: 485, y: 185 }, dispatched: true, state: 'maharashtra' },
  { id: 'UNIT-MH-A2', name: 'Unit Alpha-2', type: 'Patrol Car', status: 'Available', sector: 'Alpha', officer: 'Off. S. Kumar', coordinates: { x: 130, y: 155 }, dispatched: false, state: 'maharashtra' },
  { id: 'UNIT-MH-B6', name: 'Unit Bravo-6', type: 'SUV', status: 'Available', sector: 'Bravo', officer: 'Sgt. P. Chen', coordinates: { x: 360, y: 235 }, dispatched: false, state: 'maharashtra' },
  { id: 'UNIT-MH-CYBER', name: 'Cyber Unit', type: 'Command Vehicle', status: 'Deployed', sector: 'Echo', officer: 'Det. A. Novak', coordinates: { x: 515, y: 215 }, dispatched: true, state: 'maharashtra' },

  // Delhi
  { id: 'UNIT-DL-A1', name: 'Unit Alpha-1', type: 'Patrol Car', status: 'Available', sector: 'Alpha', officer: 'Sgt. R. Sharma', coordinates: { x: 150, y: 120 }, dispatched: false, state: 'delhi' },
  { id: 'UNIT-DL-B2', name: 'Unit Bravo-2', type: 'SUV', status: 'Responding', sector: 'Bravo', officer: 'Off. A. Khan', coordinates: { x: 340, y: 210 }, dispatched: true, state: 'delhi' },
  { id: 'UNIT-DL-C3', name: 'Unit Charlie-3', type: 'Patrol Car', status: 'On Scene', sector: 'Charlie', officer: 'Off. J. Singh', coordinates: { x: 450, y: 280 }, dispatched: true, state: 'delhi' },

  // Karnataka
  { id: 'UNIT-KA-A1', name: 'Unit Alpha-1', type: 'Patrol Car', status: 'Available', sector: 'Alpha', officer: 'Off. S. Murthy', coordinates: { x: 120, y: 140 }, dispatched: false, state: 'karnataka' },
  { id: 'UNIT-KA-B2', name: 'Unit Bravo-2', type: 'Patrol Car', status: 'Responding', sector: 'Bravo', officer: 'Off. R. Gowda', coordinates: { x: 310, y: 220 }, dispatched: true, state: 'karnataka' },
  { id: 'UNIT-KA-C3', name: 'Unit Charlie-3', type: 'SUV', status: 'Available', sector: 'Charlie', officer: 'Sgt. P. Reddy', coordinates: { x: 410, y: 270 }, dispatched: false, state: 'karnataka' }
];

const INITIAL_INCIDENTS = [
  {
    id: 'INC-MH-8820',
    type: 'Violent',
    category: 'Assault',
    date: '2026-05-27',
    time: '18:15',
    location: 'Mumbai City — Sector Alpha',
    zip: 'MH0001',
    severity: 'Critical',
    status: 'Under Investigation',
    unit: 'Unit Alpha-7',
    description: 'Physical altercation reported between two groups of individuals. Located in Mumbai City, Maharashtra. Emergency units notified.',
    coordinates: { x: 185, y: 135 },
    notes: ['Incident logged in Maharashtra Police registry', 'Patrol squad dispatched'],
    anonymous: true,
    contact: null,
    state: 'maharashtra'
  },
  {
    id: 'INC-MH-8821',
    type: 'Property',
    category: 'Theft',
    date: '2026-05-27',
    time: '19:40',
    location: 'Pune — Sector Bravo',
    zip: 'MH0002',
    severity: 'Medium',
    status: 'Dispatch Sent',
    unit: 'Unit Bravo-3',
    description: 'Larceny of commercial goods from a local retail outlet. Located in Pune, Maharashtra.',
    coordinates: { x: 315, y: 205 },
    notes: ['Incident logged', 'Patrol squad dispatched'],
    anonymous: false,
    contact: 'Citizen Witness — +91 98888 11111',
    state: 'maharashtra'
  },
  {
    id: 'INC-MH-8822',
    type: 'Cyber',
    category: 'Phishing',
    date: '2026-05-27',
    time: '14:20',
    location: 'Mumbai City — Sector Echo',
    zip: 'MH0001',
    severity: 'High',
    status: 'Under Investigation',
    unit: 'Cyber Unit',
    description: 'Coordinated phishing campaign targeting regional bank accounts. Concentrated in Mumbai financial district.',
    coordinates: { x: 515, y: 215 },
    notes: ['Incident logged', 'Cyber Cell notified'],
    anonymous: false,
    contact: 'Bank Officer — +91 97777 22222',
    state: 'maharashtra'
  },
  {
    id: 'INC-DL-8820',
    type: 'Suspicious Activity',
    category: 'Unattended Package',
    date: '2026-05-27',
    time: '15:10',
    location: 'Central Delhi — Sector Charlie',
    zip: 'DL0003',
    severity: 'High',
    status: 'Under Investigation',
    unit: 'Unit Charlie-3',
    description: 'Unattended black backpack found near metro station entrance. Area cordoned off as a precaution.',
    coordinates: { x: 450, y: 280 },
    notes: ['Incident logged', 'Bomb disposal squad dispatched'],
    anonymous: true,
    contact: null,
    state: 'delhi'
  },
  {
    id: 'INC-KA-8820',
    type: 'Cyber',
    category: 'Online Fraud',
    date: '2026-05-27',
    time: '11:05',
    location: 'Bengaluru City — Sector Bravo',
    zip: 'KA0001',
    severity: 'High',
    status: 'Dispatch Sent',
    unit: 'Unit Bravo-2',
    description: 'Report of online financial fraud involving a fake investment portal active in HSR layout.',
    coordinates: { x: 310, y: 220 },
    notes: ['Report logged', 'CEN Police notified'],
    anonymous: false,
    contact: 'Citizen — +91 96666 33333',
    state: 'karnataka'
  }
];

const INITIAL_DB = {
  incidents: INITIAL_INCIDENTS,
  patrols: INITIAL_PATROL_UNITS,
  systemEvents: [
    { timestamp: new Date().toISOString(), action: 'Database initialized', user: 'SYSTEM' }
  ]
};

// --- DB FILE ACCESS METHODS ---

function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      // Create with seed data
      fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf8');
      return INITIAL_DB;
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading DB file:', error);
    return INITIAL_DB;
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing DB file:', error);
    return false;
  }
}

// --- DATABASE API ---

const db = {
  // Get all incidents (optionally filtered by state)
  getIncidents: (stateFilter) => {
    const data = readDb();
    if (stateFilter) {
      return data.incidents.filter(inc => inc.state.toLowerCase() === stateFilter.toLowerCase());
    }
    return data.incidents;
  },

  // Save/insert new incident
  addIncident: (incident) => {
    const data = readDb();
    data.incidents.unshift(incident); // Add to beginning of array for chronological feed
    writeDb(data);
    return incident;
  },

  // Update status, notes, or unit of an incident
  updateIncident: (id, updates) => {
    const data = readDb();
    let updatedIncident = null;
    
    data.incidents = data.incidents.map(inc => {
      if (inc.id === id) {
        updatedIncident = { ...inc, ...updates };
        return updatedIncident;
      }
      return inc;
    });

    if (updatedIncident) {
      // Log event
      data.systemEvents.unshift({
        timestamp: new Date().toISOString(),
        action: `Updated incident ${id}: ${Object.keys(updates).join(', ')}`,
        user: 'DISPATCHER'
      });
      writeDb(data);
    }
    
    return updatedIncident;
  },

  // Get patrols (optionally filtered by state)
  getPatrols: (stateFilter) => {
    const data = readDb();
    if (stateFilter) {
      return data.patrols.filter(p => p.state.toLowerCase() === stateFilter.toLowerCase());
    }
    return data.patrols;
  },

  // Update patrol unit status/assignment
  updatePatrol: (id, updates) => {
    const data = readDb();
    let updatedPatrol = null;

    data.patrols = data.patrols.map(p => {
      if (p.id === id) {
        updatedPatrol = { ...p, ...updates };
        return updatedPatrol;
      }
      return p;
    });

    if (updatedPatrol) {
      writeDb(data);
    }
    
    return updatedPatrol;
  },

  // Log a system activity event
  logEvent: (action, user = 'DISPATCHER') => {
    const data = readDb();
    const event = { timestamp: new Date().toISOString(), action, user };
    data.systemEvents.unshift(event);
    writeDb(data);
    return event;
  },

  // Get system log
  getEvents: () => {
    const data = readDb();
    return data.systemEvents || [];
  }
};

module.exports = db;
