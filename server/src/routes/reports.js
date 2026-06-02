// ============================================================
// routes/reports.js — Crime Report CRUD API
// ============================================================
const express = require('express');
const { body, query, param } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const prisma = require('../lib/prisma');
const { authenticate, optionalAuthenticate, requirePolice } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { upload } = require('../middleware/upload');
const { auditLog } = require('../middleware/audit');

const router = express.Router();

// ─── Helper to generate incident ID ──────────────────────────
function generateIncidentId(state = 'XX') {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `INC-${state.toUpperCase()}-${num}`;
}

// ─── GET all reports (with filters) ──────────────────────────
router.get('/',
  authenticate,
  requirePolice,
  async (req, res) => {
    try {
      const {
        status, severity, categoryId, state, zoneId,
        startDate, endDate, search, page = 1, limit = 20
      } = req.query;

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {
        deletedAt: null,
        ...(status && { status }),
        ...(severity && { severity }),
        ...(categoryId && { categoryId }),
        ...(zoneId && { zoneId }),
        ...(state && { zone: { state } }),
        ...(startDate && endDate && {
          incidentDate: {
            gte: new Date(startDate),
            lte: new Date(endDate)
          }
        }),
        ...(search && {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { locationName: { contains: search, mode: 'insensitive' } },
            { incidentId: { contains: search, mode: 'insensitive' } },
          ]
        })
      };

      const [reports, total] = await Promise.all([
        prisma.crimeReport.findMany({
          where,
          include: {
            category: { select: { id: true, name: true, icon: true } },
            zone: { select: { id: true, name: true, state: true } },
            reporter: { select: { id: true, fullName: true, email: true } },
            assignedTo: { select: { id: true, fullName: true } },
            media: { select: { id: true, fileUrl: true, fileType: true, fileName: true } },
            _count: { select: { statusHistory: true } }
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit),
        }),
        prisma.crimeReport.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          reports,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / parseInt(limit))
          }
        }
      });
    } catch (error) {
      console.error('Get reports error:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ─── GET my reports (citizen) ─────────────────────────────────
router.get('/my-reports', authenticate, async (req, res) => {
  try {
    const reports = await prisma.crimeReport.findMany({
      where: { reporterId: req.user.id, deletedAt: null },
      include: {
        category: { select: { name: true, icon: true } },
        media: { select: { fileUrl: true, fileType: true } },
        statusHistory: { orderBy: { createdAt: 'desc' }, take: 3 }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: { reports } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ─── GET report by tracking token (public) ───────────────────
router.get('/track/:token', async (req, res) => {
  try {
    const report = await prisma.crimeReport.findUnique({
      where: { trackingToken: req.params.token, deletedAt: null },
      select: {
        incidentId: true, title: true, status: true, severity: true,
        incidentDate: true, locationName: true, createdAt: true,
        category: { select: { name: true } },
        statusHistory: {
          select: { newStatus: true, notes: true, createdAt: true },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!report) return res.status(404).json({ success: false, error: 'Report not found' });
    res.json({ success: true, data: { report } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ─── GET single report ─────────────────────────────────────────
router.get('/:id', authenticate, async (req, res) => {
  try {
    const report = await prisma.crimeReport.findFirst({
      where: {
        id: req.params.id,
        deletedAt: null,
        // Citizen can only see their own reports
        ...(req.user.role === 'CITIZEN' && { reporterId: req.user.id })
      },
      include: {
        category: true,
        zone: true,
        reporter: { select: { id: true, fullName: true, email: true } },
        assignedTo: { select: { id: true, fullName: true } },
        verifiedBy: { select: { id: true, fullName: true } },
        media: true,
        statusHistory: {
          include: { changedBy: { select: { fullName: true, role: true } } },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!report) return res.status(404).json({ success: false, error: 'Report not found' });
    res.json({ success: true, data: { report } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ─── CREATE report ─────────────────────────────────────────────
router.post('/',
  optionalAuthenticate,
  [
    body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
    body('description').trim().isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
    body('categoryId').notEmpty().withMessage('Crime category is required'),
    body('severity').isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).withMessage('Invalid severity'),
    body('incidentDate').isISO8601().withMessage('Valid incident date required'),
    body('locationName').trim().notEmpty().withMessage('Location is required'),
    body('isAnonymous').optional().isBoolean(),
    body('latitude').optional().isFloat({ min: 8, max: 37 }).withMessage('Invalid latitude for India'),
    body('longitude').optional().isFloat({ min: 68, max: 98 }).withMessage('Invalid longitude for India'),
  ],
  validate,
  async (req, res) => {
    try {
      const {
        title, description, categoryId, severity, incidentDate, incidentTime,
        locationName, locationAddress, latitude, longitude, zipCode, zoneId,
        isAnonymous, contactName, contactEmail, contactPhone
      } = req.body;

      // Verify category exists
      const category = await prisma.crimeCategory.findUnique({ where: { id: categoryId } });
      if (!category) return res.status(400).json({ success: false, error: 'Invalid crime category' });

      // Generate report
      const report = await prisma.crimeReport.create({
        data: {
          incidentId: generateIncidentId(),
          title,
          description,
          categoryId,
          severity,
          incidentDate: new Date(incidentDate),
          incidentTime: incidentTime || null,
          locationName,
          locationAddress: locationAddress || null,
          latitude: latitude ? parseFloat(latitude) : null,
          longitude: longitude ? parseFloat(longitude) : null,
          zipCode: zipCode || null,
          zoneId: zoneId || null,
          isAnonymous: isAnonymous === true || isAnonymous === 'true',
          reporterId: req.user?.id || null,
          contactName: (!isAnonymous && contactName) ? contactName : null,
          contactEmail: (!isAnonymous && contactEmail) ? contactEmail : null,
          contactPhone: (!isAnonymous && contactPhone) ? contactPhone : null,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          source: 'WEB',
        },
        include: {
          category: { select: { name: true, icon: true } },
          zone: { select: { name: true, state: true } }
        }
      });

      // Create initial status history entry
      await prisma.reportStatusHistory.create({
        data: {
          reportId: report.id,
          newStatus: 'PENDING',
          notes: 'Report submitted and logged in system',
          changedById: req.user?.id || null,
        }
      });

      // Notify admins via notification (simplified)
      const admins = await prisma.user.findMany({
        where: { role: { in: ['ADMIN', 'POLICE'] }, isActive: true },
        select: { id: true }
      });
      
      if (admins.length > 0) {
        await prisma.notification.createMany({
          data: admins.map(admin => ({
            userId: admin.id,
            type: 'REPORT_STATUS_UPDATE',
            title: 'New Incident Report',
            message: `New ${severity} severity report: ${title}`,
            reportId: report.id,
          }))
        });
      }

      res.status(201).json({
        success: true,
        message: 'Report submitted successfully',
        data: {
          report: {
            id: report.id,
            incidentId: report.incidentId,
            trackingToken: report.trackingToken,
            status: report.status,
            category: report.category,
          }
        }
      });
    } catch (error) {
      console.error('Create report error:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ─── UPDATE report status ──────────────────────────────────────
router.put('/:id/status',
  authenticate,
  requirePolice,
  auditLog('UPDATE_REPORT_STATUS', 'crime_reports'),
  [
    body('status').isIn(['PENDING', 'UNDER_INVESTIGATION', 'DISPATCH_SENT', 'APPROVED', 'REJECTED', 'RESOLVED', 'MORE_INFO_REQUESTED']),
    body('notes').optional().trim(),
  ],
  validate,
  async (req, res) => {
    try {
      const { status, notes } = req.body;
      
      const report = await prisma.crimeReport.findFirst({
        where: { id: req.params.id, deletedAt: null }
      });
      if (!report) return res.status(404).json({ success: false, error: 'Report not found' });

      const [updated] = await prisma.$transaction([
        prisma.crimeReport.update({
          where: { id: req.params.id },
          data: {
            status,
            ...(status === 'APPROVED' && { verifiedById: req.user.id, verifiedAt: new Date() }),
            ...(notes && { verificationNotes: notes }),
          },
          include: { category: true, zone: true }
        }),
        prisma.reportStatusHistory.create({
          data: {
            reportId: req.params.id,
            oldStatus: report.status,
            newStatus: status,
            changedById: req.user.id,
            notes,
          }
        }),
      ]);

      // Notify reporter if not anonymous
      if (report.reporterId) {
        await prisma.notification.create({
          data: {
            userId: report.reporterId,
            type: 'REPORT_STATUS_UPDATE',
            title: 'Report Status Updated',
            message: `Your report ${report.incidentId} status changed to: ${status.replace(/_/g, ' ')}`,
            reportId: report.id,
          }
        });
      }

      res.json({ success: true, message: 'Status updated', data: { report: updated } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ─── ASSIGN report to officer ─────────────────────────────────
router.put('/:id/assign',
  authenticate,
  requirePolice,
  [body('officerId').notEmpty()],
  validate,
  async (req, res) => {
    try {
      const updated = await prisma.crimeReport.update({
        where: { id: req.params.id },
        data: { assignedToId: req.body.officerId, status: 'UNDER_INVESTIGATION' },
        include: { assignedTo: { select: { fullName: true } } }
      });
      res.json({ success: true, data: { report: updated } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ─── UPLOAD media to report ───────────────────────────────────
router.post('/:id/media',
  authenticate,
  upload.array('files', 5),
  async (req, res) => {
    try {
      const report = await prisma.crimeReport.findFirst({
        where: {
          id: req.params.id,
          deletedAt: null,
          ...(req.user.role === 'CITIZEN' && { reporterId: req.user.id })
        }
      });
      if (!report) return res.status(404).json({ success: false, error: 'Report not found' });

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ success: false, error: 'No files uploaded' });
      }

      const mediaRecords = await prisma.reportMedia.createMany({
        data: req.files.map(file => ({
          reportId: report.id,
          fileName: file.filename,
          originalName: file.originalname,
          fileUrl: `/uploads/reports/${file.filename}`,
          fileType: file.mimetype.startsWith('image') ? 'image' : file.mimetype.startsWith('video') ? 'video' : 'document',
          mimeType: file.mimetype,
          fileSize: file.size,
        }))
      });

      res.json({ success: true, message: `${req.files.length} file(s) uploaded`, data: { count: mediaRecords.count } });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ─── EXPORT reports (CSV) ──────────────────────────────────────
router.get('/export/csv', authenticate, requirePolice, async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    const where = {
      deletedAt: null,
      ...(status && { status }),
      ...(startDate && endDate && {
        incidentDate: { gte: new Date(startDate), lte: new Date(endDate) }
      })
    };

    const reports = await prisma.crimeReport.findMany({
      where,
      include: { category: true, zone: true },
      orderBy: { incidentDate: 'desc' }
    });

    // Build CSV
    const headers = ['ID', 'Title', 'Category', 'Severity', 'Status', 'Date', 'Location', 'Zone', 'Anonymous', 'Created'];
    const rows = reports.map(r => [
      r.incidentId, `"${r.title}"`, r.category?.name || '', r.severity, r.status,
      r.incidentDate.toISOString().split('T')[0], `"${r.locationName}"`, r.zone?.name || '',
      r.isAnonymous, r.createdAt.toISOString()
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="shieldpulse-reports-${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
