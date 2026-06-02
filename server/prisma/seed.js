// ============================================================
// prisma/seed.js — Database Seed Script
// Populates the database with initial data derived from
// the existing indiaStateData.js NCRB-aligned dataset
// ============================================================
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // ─── 1. Crime Categories ─────────────────────────────────────
  console.log('📁 Seeding crime categories...');
  const categories = [
    // Violent
    { name: 'Assault', icon: '⚔️', defaultSeverity: 'HIGH', parent: 'Violent Crime' },
    { name: 'Armed Robbery', icon: '🔫', defaultSeverity: 'CRITICAL', parent: 'Violent Crime' },
    { name: 'Domestic Violence', icon: '🏠', defaultSeverity: 'HIGH', parent: 'Violent Crime' },
    { name: 'Homicide', icon: '🚨', defaultSeverity: 'CRITICAL', parent: 'Violent Crime' },
    { name: 'Kidnapping', icon: '👤', defaultSeverity: 'CRITICAL', parent: 'Violent Crime' },
    { name: 'Rioting', icon: '🔥', defaultSeverity: 'HIGH', parent: 'Violent Crime' },
    // Property
    { name: 'Burglary', icon: '🏚️', defaultSeverity: 'HIGH', parent: 'Property Crime' },
    { name: 'Vehicle Theft', icon: '🚗', defaultSeverity: 'MEDIUM', parent: 'Property Crime' },
    { name: 'Theft / Shoplifting', icon: '👜', defaultSeverity: 'LOW', parent: 'Property Crime' },
    { name: 'Vandalism', icon: '🖊️', defaultSeverity: 'LOW', parent: 'Property Crime' },
    { name: 'Chain Snatching', icon: '📿', defaultSeverity: 'MEDIUM', parent: 'Property Crime' },
    // Cyber
    { name: 'Phishing / Banking Fraud', icon: '🎣', defaultSeverity: 'HIGH', parent: 'Cyber Crime' },
    { name: 'Online Scam', icon: '💻', defaultSeverity: 'MEDIUM', parent: 'Cyber Crime' },
    { name: 'Identity Theft', icon: '🪪', defaultSeverity: 'HIGH', parent: 'Cyber Crime' },
    { name: 'Ransomware', icon: '🔒', defaultSeverity: 'CRITICAL', parent: 'Cyber Crime' },
    { name: 'Cyber Harassment', icon: '📱', defaultSeverity: 'MEDIUM', parent: 'Cyber Crime' },
    // Women & Child
    { name: 'Harassment', icon: '⚠️', defaultSeverity: 'MEDIUM', parent: 'Women & Child Safety' },
    { name: 'Stalking', icon: '👁️', defaultSeverity: 'HIGH', parent: 'Women & Child Safety' },
    { name: 'Child Abuse', icon: '🧒', defaultSeverity: 'CRITICAL', parent: 'Women & Child Safety' },
    // Suspicious
    { name: 'Unattended Package', icon: '📦', defaultSeverity: 'HIGH', parent: 'Suspicious Activity' },
    { name: 'Suspicious Loitering', icon: '🕵️', defaultSeverity: 'LOW', parent: 'Suspicious Activity' },
    { name: 'Trespassing', icon: '🚫', defaultSeverity: 'LOW', parent: 'Suspicious Activity' },
    // Traffic
    { name: 'Hit and Run', icon: '🚦', defaultSeverity: 'HIGH', parent: 'Traffic Incident' },
    { name: 'DUI / Drunk Driving', icon: '🍺', defaultSeverity: 'HIGH', parent: 'Traffic Incident' },
    { name: 'Reckless Driving', icon: '⚡', defaultSeverity: 'MEDIUM', parent: 'Traffic Incident' },
  ];

  const parentNames = [...new Set(categories.map(c => c.parent))];
  
  // Create parent categories
  const parentCats = {};
  for (const name of parentNames) {
    const iconMap = {
      'Violent Crime': '⚔️', 'Property Crime': '🏠', 'Cyber Crime': '💻',
      'Women & Child Safety': '🛡️', 'Suspicious Activity': '👁️', 'Traffic Incident': '🚗'
    };
    const severityMap = {
      'Violent Crime': 'HIGH', 'Property Crime': 'MEDIUM', 'Cyber Crime': 'HIGH',
      'Women & Child Safety': 'HIGH', 'Suspicious Activity': 'MEDIUM', 'Traffic Incident': 'MEDIUM'
    };
    const cat = await prisma.crimeCategory.upsert({
      where: { name },
      update: {},
      create: { name, icon: iconMap[name], defaultSeverity: severityMap[name] }
    });
    parentCats[name] = cat.id;
  }

  // Create child categories
  const catMap = {};
  for (const c of categories) {
    const cat = await prisma.crimeCategory.upsert({
      where: { name: c.name },
      update: {},
      create: { name: c.name, icon: c.icon, defaultSeverity: c.defaultSeverity, parentId: parentCats[c.parent] }
    });
    catMap[c.name] = cat.id;
  }
  console.log(`   ✅ Created ${categories.length + parentNames.length} crime categories`);

  // ─── 2. Zones (12 major Indian states + key cities) ──────────
  console.log('🗺️  Seeding zones...');
  const zones = [
    { name: 'Mumbai City', code: 'MH-MUMBAI', state: 'maharashtra', district: 'Mumbai', latitude: 19.0760, longitude: 72.8777 },
    { name: 'Pune', code: 'MH-PUNE', state: 'maharashtra', district: 'Pune', latitude: 18.5204, longitude: 73.8567 },
    { name: 'Thane', code: 'MH-THANE', state: 'maharashtra', district: 'Thane', latitude: 19.2183, longitude: 72.9781 },
    { name: 'New Delhi Central', code: 'DL-CENTRAL', state: 'delhi', district: 'Central Delhi', latitude: 28.6139, longitude: 77.2090 },
    { name: 'South Delhi', code: 'DL-SOUTH', state: 'delhi', district: 'South Delhi', latitude: 28.5355, longitude: 77.2490 },
    { name: 'North East Delhi', code: 'DL-NE', state: 'delhi', district: 'North East Delhi', latitude: 28.7041, longitude: 77.2399 },
    { name: 'Bengaluru City', code: 'KA-BLR', state: 'karnataka', district: 'Bengaluru Urban', latitude: 12.9716, longitude: 77.5946 },
    { name: 'Cyberabad', code: 'TS-CYBERABAD', state: 'telangana', district: 'Cyberabad', latitude: 17.4400, longitude: 78.3489 },
    { name: 'Hyderabad', code: 'TS-HYD', state: 'telangana', district: 'Hyderabad', latitude: 17.3850, longitude: 78.4867 },
    { name: 'Chennai', code: 'TN-CHENNAI', state: 'tamil_nadu', district: 'Chennai', latitude: 13.0827, longitude: 80.2707 },
    { name: 'Lucknow', code: 'UP-LKO', state: 'uttar_pradesh', district: 'Lucknow', latitude: 26.8467, longitude: 80.9462 },
    { name: 'Kolkata', code: 'WB-KOL', state: 'west_bengal', district: 'Kolkata', latitude: 22.5726, longitude: 88.3639 },
    { name: 'Ahmedabad', code: 'GJ-AMD', state: 'gujarat', district: 'Ahmedabad', latitude: 23.0225, longitude: 72.5714 },
    { name: 'Jaipur', code: 'RJ-JP', state: 'rajasthan', district: 'Jaipur', latitude: 26.9124, longitude: 75.7873 },
    { name: 'Bhopal', code: 'MP-BPL', state: 'madhya_pradesh', district: 'Bhopal', latitude: 23.2599, longitude: 77.4126 },
    { name: 'Patna', code: 'BR-PAT', state: 'bihar', district: 'Patna', latitude: 25.5941, longitude: 85.1376 },
    { name: 'Thiruvananthapuram', code: 'KL-TVM', state: 'kerala', district: 'Thiruvananthapuram', latitude: 8.5241, longitude: 76.9366 },
  ];

  const zoneMap = {};
  for (const z of zones) {
    const zone = await prisma.zone.upsert({
      where: { code: z.code },
      update: {},
      create: z
    });
    zoneMap[z.code] = zone.id;
  }
  console.log(`   ✅ Created ${zones.length} zones`);

  // ─── 3. Default Users ─────────────────────────────────────────
  console.log('👤 Seeding users...');
  const passwordHash = await bcrypt.hash('ShieldPulse@123', 12);
  
  const users = [
    {
      email: 'admin@shieldpulse.gov.in',
      passwordHash,
      fullName: 'System Administrator',
      role: 'ADMIN',
      badgeNumber: 'ADM-001',
      department: 'IT & Systems Administration',
      isActive: true,
    },
    {
      email: 'officer@shieldpulse.gov.in',
      passwordHash,
      fullName: 'Inspector Raj Kumar',
      role: 'POLICE',
      badgeNumber: 'IPS-4821',
      department: 'Maharashtra Police — Cyber Cell',
      isActive: true,
    },
    {
      email: 'citizen@example.com',
      passwordHash,
      fullName: 'Priya Sharma',
      role: 'CITIZEN',
      phone: '+91 9876543210',
      isActive: true,
    },
  ];

  const userMap = {};
  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: u
    });
    userMap[u.email] = user.id;
  }
  console.log(`   ✅ Created ${users.length} default users`);

  // ─── 4. Sample Crime Reports ──────────────────────────────────
  console.log('📋 Seeding sample crime reports...');
  
  const sampleReports = [
    {
      incidentId: 'INC-MH-8820',
      title: 'Physical Altercation at Mumbai City Market',
      description: 'Physical altercation reported between two groups of individuals near the main commercial street. Armed response team notified. Area secured by patrol units.',
      categoryId: catMap['Assault'],
      severity: 'CRITICAL',
      status: 'UNDER_INVESTIGATION',
      incidentDate: new Date('2026-05-27'),
      incidentTime: '18:15',
      locationName: 'Crawford Market — Sector Alpha',
      latitude: 18.9545, longitude: 72.8343,
      zipCode: '400001',
      zoneId: zoneMap['MH-MUMBAI'],
      isAnonymous: true,
      reporterId: userMap['citizen@example.com'],
      source: 'WEB',
    },
    {
      incidentId: 'INC-MH-8821',
      title: 'Coordinated UPI Phishing Campaign — Mumbai Financial District',
      description: 'Coordinated phishing campaign targeting regional bank accounts identified in the Mumbai financial district. Cyber Cell notified. Multiple victims reported.',
      categoryId: catMap['Phishing / Banking Fraud'],
      severity: 'HIGH',
      status: 'DISPATCH_SENT',
      incidentDate: new Date('2026-05-27'),
      incidentTime: '14:20',
      locationName: 'Nariman Point — Sector Echo',
      latitude: 18.9256, longitude: 72.8242,
      zipCode: '400021',
      zoneId: zoneMap['MH-MUMBAI'],
      isAnonymous: false,
      contactName: 'Bank Security Officer',
      contactPhone: '+91 97777 22222',
      reporterId: userMap['citizen@example.com'],
      source: 'WEB',
    },
    {
      incidentId: 'INC-DL-8820',
      title: 'Unattended Package — Central Delhi Metro Station',
      description: 'Unattended black backpack found near metro station entrance. Area cordoned off as precautionary measure. Bomb disposal squad responded, bag cleared.',
      categoryId: catMap['Unattended Package'],
      severity: 'HIGH',
      status: 'RESOLVED',
      incidentDate: new Date('2026-05-27'),
      incidentTime: '15:10',
      locationName: 'Connaught Place Metro Station',
      latitude: 28.6329, longitude: 77.2195,
      zipCode: '110001',
      zoneId: zoneMap['DL-CENTRAL'],
      isAnonymous: true,
      source: 'MOBILE',
    },
    {
      incidentId: 'INC-KA-8820',
      title: 'Online Investment Fraud — HSR Layout Bengaluru',
      description: 'Report of online financial fraud involving a fake cryptocurrency investment portal active in Bengaluru IT corridor. Multiple victims including IT employees.',
      categoryId: catMap['Online Scam'],
      severity: 'HIGH',
      status: 'APPROVED',
      incidentDate: new Date('2026-05-27'),
      incidentTime: '11:05',
      locationName: 'HSR Layout — Sector 2',
      latitude: 12.9121, longitude: 77.6446,
      zipCode: '560102',
      zoneId: zoneMap['KA-BLR'],
      isAnonymous: false,
      contactName: 'Mr. Arun Menon',
      contactPhone: '+91 96666 33333',
      source: 'WEB',
    },
    {
      incidentId: 'INC-TS-8820',
      title: 'Ransomware Attack on SME — Cyberabad Tech Park',
      description: 'Ransomware attack reported on a small business network in Cyberabad technology park. Files encrypted, ransom demand of Rs. 50 lakhs made. Incident under active investigation.',
      categoryId: catMap['Ransomware'],
      severity: 'CRITICAL',
      status: 'UNDER_INVESTIGATION',
      incidentDate: new Date('2026-05-26'),
      incidentTime: '09:30',
      locationName: 'Hitec City — Cyberabad Tech Park',
      latitude: 17.4499, longitude: 78.3803,
      zipCode: '500081',
      zoneId: zoneMap['TS-CYBERABAD'],
      isAnonymous: false,
      contactName: 'IT Security Manager',
      source: 'WEB',
    },
    {
      incidentId: 'INC-TN-8820',
      title: 'Stalking and Harassment — Chennai College Area',
      description: 'Group of female students reported persistent harassment and stalking near the college campus gate. Anti-harassment squad notified. CCTV footage being reviewed.',
      categoryId: catMap['Stalking'],
      severity: 'HIGH',
      status: 'UNDER_INVESTIGATION',
      incidentDate: new Date('2026-05-26'),
      incidentTime: '18:45',
      locationName: 'Anna University Campus Area',
      latitude: 13.0112, longitude: 80.2337,
      zipCode: '600025',
      zoneId: zoneMap['TN-CHENNAI'],
      isAnonymous: false,
      contactName: 'Student Representative',
      source: 'MOBILE',
    },
  ];

  for (const r of sampleReports) {
    await prisma.crimeReport.upsert({
      where: { incidentId: r.incidentId },
      update: {},
      create: r
    });
  }
  console.log(`   ✅ Created ${sampleReports.length} sample reports`);

  // ─── 5. Patrol Units ──────────────────────────────────────────
  console.log('🚔 Seeding patrol units...');
  const patrols = [
    { unitId: 'UNIT-MH-A7', name: 'Unit Alpha-7', type: 'Patrol Car', officerName: 'Sgt. T. Williams', badgeNumber: 'MH-4821', status: 'ON_SCENE', currentZoneId: zoneMap['MH-MUMBAI'], dispatched: true, state: 'maharashtra', latitude: 19.0760, longitude: 72.8777 },
    { unitId: 'UNIT-MH-B3', name: 'Unit Bravo-3', type: 'Patrol Car', officerName: 'Off. M. Rodriguez', badgeNumber: 'MH-3210', status: 'RESPONDING', currentZoneId: zoneMap['MH-PUNE'], dispatched: true, state: 'maharashtra', latitude: 18.5204, longitude: 73.8567 },
    { unitId: 'UNIT-MH-C1', name: 'Unit Charlie-1', type: 'SUV', officerName: 'Sgt. K. Osei', badgeNumber: 'MH-1892', status: 'AVAILABLE', dispatched: false, state: 'maharashtra', latitude: 19.2183, longitude: 72.9781 },
    { unitId: 'UNIT-MH-CYBER', name: 'Cyber Cell Unit', type: 'Command Vehicle', officerName: 'Det. A. Novak', badgeNumber: 'MH-CYBER-01', status: 'DEPLOYED', currentZoneId: zoneMap['MH-MUMBAI'], dispatched: true, state: 'maharashtra', latitude: 19.0760, longitude: 72.8777 },
    { unitId: 'UNIT-DL-A1', name: 'Unit Alpha-1', type: 'Patrol Car', officerName: 'Sgt. R. Sharma', badgeNumber: 'DL-4411', status: 'AVAILABLE', dispatched: false, state: 'delhi', latitude: 28.6139, longitude: 77.2090 },
    { unitId: 'UNIT-DL-B2', name: 'Unit Bravo-2', type: 'SUV', officerName: 'Off. A. Khan', badgeNumber: 'DL-3322', status: 'RESPONDING', currentZoneId: zoneMap['DL-SOUTH'], dispatched: true, state: 'delhi', latitude: 28.5355, longitude: 77.2490 },
    { unitId: 'UNIT-KA-A1', name: 'Unit Alpha-1', type: 'Patrol Car', officerName: 'Off. S. Murthy', badgeNumber: 'KA-8821', status: 'AVAILABLE', dispatched: false, state: 'karnataka', latitude: 12.9716, longitude: 77.5946 },
    { unitId: 'UNIT-TS-B1', name: 'Unit Bravo-1', type: 'Patrol Car', officerName: 'Off. P. Reddy', badgeNumber: 'TS-2211', status: 'ON_SCENE', currentZoneId: zoneMap['TS-CYBERABAD'], dispatched: true, state: 'telangana', latitude: 17.4400, longitude: 78.3489 },
  ];

  for (const p of patrols) {
    await prisma.patrolUnit.upsert({
      where: { unitId: p.unitId },
      update: {},
      create: p
    });
  }
  console.log(`   ✅ Created ${patrols.length} patrol units`);

  // ─── 6. Sample Alerts ─────────────────────────────────────────
  console.log('🚨 Seeding alerts...');
  const alerts = [
    { title: 'High Cyber Crime Activity', message: 'ML Engine flags elevated UPI phishing probability in Mumbai financial districts. Citizens advised to verify all digital payment requests.', severity: 'WARNING', zoneId: zoneMap['MH-MUMBAI'], isActive: true },
    { title: 'Safety Advisory — Bengaluru IT Corridor', message: 'Increased reports of investment fraud targeting tech employees in Bengaluru. Verify investment platforms before transacting.', severity: 'INFO', zoneId: zoneMap['KA-BLR'], isActive: true },
    { title: 'Active Police Operation — Delhi Central', message: 'Ongoing anti-theft operation in Central Delhi. Increased patrol presence. Citizens may experience minor delays.', severity: 'INFO', zoneId: zoneMap['DL-CENTRAL'], isActive: true },
  ];

  for (const a of alerts) {
    await prisma.alert.create({ data: a }).catch(() => {});
  }
  console.log(`   ✅ Created ${alerts.length} alerts`);

  // ─── 7. Sample Predictions ────────────────────────────────────
  console.log('🤖 Seeding ML predictions...');
  const predictions = [
    { zoneId: zoneMap['MH-MUMBAI'], riskScore: 0.87, riskLevel: 'HIGH', confidence: 0.83, modelVersion: 'rf-v1.0', timeframe: '24H', forecastDate: new Date(), contributingFactors: [{ factor: 'historical_density', importance: 0.34 }, { factor: 'hour_of_day', importance: 0.22 }, { factor: 'recent_incidents', importance: 0.18 }], features: { incident_count_7d: 24, cyber_frequency: 0.42 } },
    { zoneId: zoneMap['DL-CENTRAL'], riskScore: 0.72, riskLevel: 'HIGH', confidence: 0.76, modelVersion: 'rf-v1.0', timeframe: '24H', forecastDate: new Date(), contributingFactors: [{ factor: 'historical_density', importance: 0.38 }, { factor: 'population_density', importance: 0.28 }], features: { incident_count_7d: 18, population_density: 9340 } },
    { zoneId: zoneMap['KA-BLR'], riskScore: 0.65, riskLevel: 'MEDIUM', confidence: 0.79, modelVersion: 'rf-v1.0', timeframe: '24H', forecastDate: new Date(), contributingFactors: [{ factor: 'cyber_frequency', importance: 0.42 }, { factor: 'historical_density', importance: 0.31 }], features: { cyber_incident_rate: 0.38 } },
    { zoneId: zoneMap['TS-CYBERABAD'], riskScore: 0.78, riskLevel: 'HIGH', confidence: 0.81, modelVersion: 'rf-v1.0', timeframe: '24H', forecastDate: new Date(), contributingFactors: [{ factor: 'cyber_frequency', importance: 0.48 }, { factor: 'recent_incidents', importance: 0.25 }], features: { cyber_incident_rate: 0.52 } },
  ];

  const disclaimer = 'This prediction is based on historical patterns only. It does NOT predict individual behavior.';
  const biasWarning = 'Model trained on reported crime data which may contain systemic reporting biases.';
  
  for (const p of predictions) {
    await prisma.prediction.create({ data: { ...p, disclaimer, biasWarning } });
  }
  console.log(`   ✅ Created ${predictions.length} sample predictions`);

  console.log('\n✅ Seed complete!\n');
  console.log('📋 Demo Credentials:');
  console.log('   Admin:   admin@shieldpulse.gov.in  / ShieldPulse@123');
  console.log('   Police:  officer@shieldpulse.gov.in / ShieldPulse@123');
  console.log('   Citizen: citizen@example.com        / ShieldPulse@123\n');
}

main()
  .catch(e => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
