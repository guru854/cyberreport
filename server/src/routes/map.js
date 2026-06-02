// ============================================================
// routes/map.js — Geospatial / Map Data API
// ============================================================
const express = require('express');
const prisma = require('../lib/prisma');
const { optionalAuthenticate } = require('../middleware/auth');

const router = express.Router();

// ─── GET incidents for map (public) ───────────────────────────
router.get('/incidents', optionalAuthenticate, async (req, res) => {
  try {
    const { 
      state, categoryId, severity, status, 
      startDate, endDate, lat, lng, radius = 50, days
    } = req.query;

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = { gte: new Date(startDate), lte: new Date(endDate) };
    } else if (days) {
      const since = new Date();
      since.setDate(since.getDate() - parseInt(days));
      dateFilter = { gte: since };
    }

    const where = {
      deletedAt: null,
      latitude: { not: null },
      longitude: { not: null },
      ...(severity && { severity }),
      ...(categoryId && { categoryId }),
      ...(status && { status }),
      ...(state && { zone: { state } }),
      ...(((startDate && endDate) || days) && {
        incidentDate: dateFilter
      })
    };

    const reports = await prisma.crimeReport.findMany({
      where,
      select: {
        id: true, incidentId: true, title: true,
        severity: true, status: true,
        latitude: true, longitude: true, locationName: true,
        incidentDate: true,
        category: { select: { name: true, icon: true } },
        // Don't expose PII on public map
        isAnonymous: true,
      },
      orderBy: { incidentDate: 'desc' },
      take: 1000, // Cap for map performance
    });

    res.json({ success: true, data: { incidents: reports } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ─── GET heatmap data ──────────────────────────────────────────
router.get('/heatmap', optionalAuthenticate, async (req, res) => {
  try {
    const { state, days = 30 } = req.query;
    const since = new Date();
    since.setDate(since.getDate() - parseInt(days));

    const reports = await prisma.crimeReport.findMany({
      where: {
        deletedAt: null,
        latitude: { not: null },
        longitude: { not: null },
        createdAt: { gte: since },
        ...(state && { zone: { state } })
      },
      select: {
        latitude: true, longitude: true, severity: true
      }
    });

    // Format for Leaflet.heat: [lat, lng, intensity]
    const heatData = reports.map(r => [
      r.latitude,
      r.longitude,
      r.severity === 'CRITICAL' ? 1.0 :
      r.severity === 'HIGH' ? 0.75 :
      r.severity === 'MEDIUM' ? 0.5 : 0.25
    ]);

    res.json({ success: true, data: { heatData } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ─── GET zones with risk scores ────────────────────────────────
router.get('/zones', optionalAuthenticate, async (req, res) => {
  try {
    const { state } = req.query;
    
    const zones = await prisma.zone.findMany({
      where: { ...(state && { state }) },
      include: {
        _count: { select: { reports: true } },
        predictions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { riskScore: true, riskLevel: true, confidence: true }
        }
      }
    });

    res.json({ success: true, data: { zones } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ─── GET clusters (simplified) ─────────────────────────────────
router.get('/clusters', optionalAuthenticate, async (req, res) => {
  try {
    const { state, precision = 2 } = req.query;
    
    // Group by truncated lat/lng for simple clustering
    const reports = await prisma.crimeReport.findMany({
      where: {
        deletedAt: null,
        latitude: { not: null },
        longitude: { not: null },
        ...(state && { zone: { state } })
      },
      select: { latitude: true, longitude: true, severity: true }
    });

    const p = parseInt(precision);
    const clusters = {};
    reports.forEach(r => {
      const key = `${r.latitude.toFixed(p)},${r.longitude.toFixed(p)}`;
      if (!clusters[key]) {
        clusters[key] = { lat: parseFloat(r.latitude.toFixed(p)), lng: parseFloat(r.longitude.toFixed(p)), count: 0, criticalCount: 0 };
      }
      clusters[key].count++;
      if (r.severity === 'CRITICAL' || r.severity === 'HIGH') clusters[key].criticalCount++;
    });

    res.json({ success: true, data: { clusters: Object.values(clusters) } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
