// ============================================================
// server.js (NEW) — ShieldPulse Production API Server
// Express + Prisma + JWT + RBAC + Rate Limiting
// ============================================================
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');

const config = require('./src/config');

// Route handlers
const authRoutes = require('./src/routes/auth');
const reportsRoutes = require('./src/routes/reports');
const dashboardRoutes = require('./src/routes/dashboard');
const mapRoutes = require('./src/routes/map');
const predictionsRoutes = require('./src/routes/predictions');
const adminRoutes = require('./src/routes/admin');

const app = express();

// ─── Security Headers ─────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allow serving uploaded files
  contentSecurityPolicy: false, // Managed by frontend
}));

// ─── CORS ─────────────────────────────────────────────────────
app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// ─── Body Parsing ─────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Logging ──────────────────────────────────────────────────
if (config.nodeEnv !== 'test') {
  app.use(morgan(config.nodeEnv === 'development' ? 'dev' : 'combined'));
}

// ─── Rate Limiting ────────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.authMax,
  message: { success: false, error: 'Too many authentication attempts. Try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.apiMax,
  message: { success: false, error: 'Rate limit exceeded. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── Static Uploads ───────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Health Check ─────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'ShieldPulse API',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

// ─── Legacy compatibility endpoints for SystemContext ────────────────────────
app.get('/api/incidents', async (req, res) => {
  try {
    const prismaClient = require('./src/lib/prisma');
    const { state } = req.query;
    const reports = await prismaClient.crimeReport.findMany({
      where: {
        deletedAt: null,
        ...(state && { zone: { state: state.toLowerCase() } })
      },
      include: {
        category: true,
        assignedTo: true
      }
    });

    const mapped = reports.map(r => {
      const hash = r.incidentId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const x = 120 + (hash % 380);
      const y = 90 + ((hash * 7) % 280);

      let severity = r.severity.toLowerCase();
      severity = severity.charAt(0).toUpperCase() + severity.slice(1);
      
      let status = r.status.replace(/_/g, ' ').toLowerCase();
      status = status.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

      return {
        id: r.incidentId,
        type: r.category.name,
        category: r.category.name,
        date: r.incidentDate.toISOString().split('T')[0],
        time: r.incidentTime || '12:00',
        location: r.locationName,
        zip: r.zipCode || '',
        severity: severity,
        status: status,
        unit: r.assignedTo ? r.assignedTo.fullName : 'Unassigned',
        description: r.description,
        coordinates: { x, y },
        latitude: r.latitude,
        longitude: r.longitude,
        notes: r.verificationNotes ? [r.verificationNotes] : ['Logged in registry'],
        anonymous: r.isAnonymous,
        contact: r.isAnonymous ? null : `${r.contactName || ''} ${r.contactPhone || ''}`.trim() || null
      };
    });

    res.json(mapped);
  } catch (error) {
    console.error("Error in /api/incidents:", error);
    res.status(500).json([]);
  }
});

app.get('/api/patrols', async (req, res) => {
  try {
    const prismaClient = require('./src/lib/prisma');
    const { state } = req.query;
    const patrols = await prismaClient.patrolUnit.findMany({
      where: {
        ...(state && { state: state.toLowerCase() })
      },
      include: {
        currentZone: true
      }
    });

    const mapped = patrols.map(p => {
      const hash = p.unitId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const x = 120 + (hash % 380);
      const y = 90 + ((hash * 7) % 280);

      let status = p.status.replace(/_/g, ' ').toLowerCase();
      status = status.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

      return {
        id: p.unitId,
        name: p.name,
        type: p.type,
        status: status,
        sector: p.currentZone ? p.currentZone.name : 'General',
        officer: p.officerName,
        coordinates: { x, y },
        latitude: p.latitude,
        longitude: p.longitude,
        dispatched: p.dispatched
      };
    });

    res.json(mapped);
  } catch (error) {
    console.error("Error in /api/patrols:", error);
    res.status(500).json([]);
  }
});

app.put('/api/patrols/:id', async (req, res) => {
  try {
    const prismaClient = require('./src/lib/prisma');
    const { status, sector, dispatched } = req.body;
    
    const patrol = await prismaClient.patrolUnit.findUnique({
      where: { unitId: req.params.id }
    });

    if (!patrol) {
      return res.status(404).json({ error: 'Patrol unit not found' });
    }

    let zone = null;
    if (sector && sector !== 'General') {
      const zoneName = sector.split('-')[0].trim();
      zone = await prismaClient.zone.findFirst({
        where: {
          state: patrol.state,
          OR: [
            { name: { contains: zoneName } },
            { code: { contains: zoneName } }
          ]
        }
      });
    }

    const updated = await prismaClient.patrolUnit.update({
      where: { unitId: req.params.id },
      data: {
        status: status ? status.toUpperCase().replace(' ', '_') : patrol.status,
        currentZoneId: zone ? zone.id : patrol.currentZoneId,
        dispatched: dispatched !== undefined ? dispatched : patrol.dispatched
      },
      include: {
        currentZone: true
      }
    });

    const hash = updated.unitId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const x = 120 + (hash % 380);
    const y = 90 + ((hash * 7) % 280);

    let statusMapped = updated.status.replace(/_/g, ' ').toLowerCase();
    statusMapped = statusMapped.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    res.json({
      id: updated.unitId,
      name: updated.name,
      type: updated.type,
      status: statusMapped,
      sector: updated.currentZone ? updated.currentZone.name : 'General',
      officer: updated.officerName,
      coordinates: { x, y },
      latitude: updated.latitude,
      longitude: updated.longitude,
      dispatched: updated.dispatched
    });
  } catch (error) {
    console.error("Error in PUT /api/patrols/:id:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin-stats', async (req, res) => {
  try {
    const prismaClient = require('./src/lib/prisma');
    const userCount = await prismaClient.user.count({
      where: { deletedAt: null }
    });
    res.json({ userCount });
  } catch (error) {
    console.error("Error in GET /api/admin-stats:", error);
    res.status(500).json({ userCount: 3 });
  }
});

// ─── API Routes ───────────────────────────────────────────────
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/reports', apiLimiter, reportsRoutes);
app.use('/api/dashboard', apiLimiter, dashboardRoutes);
app.use('/api/map', apiLimiter, mapRoutes);
app.use('/api/predictions', apiLimiter, predictionsRoutes);
app.use('/api/admin', apiLimiter, adminRoutes);

// ─── 404 Handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route ${req.method} ${req.path} not found` });
});

// ─── Global Error Handler ─────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Global error:', err);

  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, error: 'File too large. Maximum size is 50MB.' });
  }
  if (err.message && err.message.includes('not allowed')) {
    return res.status(400).json({ success: false, error: err.message });
  }

  res.status(500).json({
    success: false,
    error: config.nodeEnv === 'production' ? 'Internal server error' : err.message
  });
});

// ─── Start Server ─────────────────────────────────────────────
const server = app.listen(config.port, () => {
  console.log(`\n🛡️  ShieldPulse API Server v2.0.0`);
  console.log(`📡  Running on: http://localhost:${config.port}`);
  console.log(`🌍  Environment: ${config.nodeEnv}`);
  console.log(`🔐  CORS Origin: ${config.cors.origin}`);
  console.log(`🗄️   Database: ${config.database.url.split('@')[1] || 'configured'}`);
  console.log(`✅  Server ready\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

module.exports = app;
