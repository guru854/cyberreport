// ============================================================
// routes/admin.js — Admin Management API
// ============================================================
const express = require('express');
const { body } = require('express-validator');
const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const { authenticate, requireAdmin, requirePolice } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { auditLog } = require('../middleware/audit');
const config = require('../config');

const router = express.Router();

// All admin routes require authentication
router.use(authenticate);

// ─── User Management ───────────────────────────────────────────

// List all users
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const { role, isActive, search, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      deletedAt: null,
      ...(role && { role }),
      ...(isActive !== undefined && { isActive: isActive === 'true' }),
      ...(search && {
        OR: [
          { email: { contains: search, mode: 'insensitive' } },
          { fullName: { contains: search, mode: 'insensitive' } },
        ]
      })
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true, email: true, fullName: true, role: true, isActive: true,
          phone: true, badgeNumber: true, department: true, lastLoginAt: true, createdAt: true,
          _count: { select: { reportedBy: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.user.count({ where })
    ]);

    res.json({ success: true, data: { users, pagination: { page: parseInt(page), total, pages: Math.ceil(total / parseInt(limit)) } } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single user
router.get('/users/:id', requireAdmin, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true, email: true, fullName: true, role: true, isActive: true,
        phone: true, badgeNumber: true, department: true, lastLoginAt: true, createdAt: true,
        reportedBy: { select: { id: true, incidentId: true, status: true, createdAt: true }, take: 10, orderBy: { createdAt: 'desc' } },
        _count: { select: { reportedBy: true, auditLogs: true } }
      }
    });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, data: { user } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update user role
router.put('/users/:id/role',
  requireAdmin,
  auditLog('CHANGE_USER_ROLE', 'users'),
  [body('role').isIn(['CITIZEN', 'POLICE', 'ADMIN'])],
  validate,
  async (req, res) => {
    try {
      if (req.params.id === req.user.id) {
        return res.status(400).json({ success: false, error: 'Cannot change your own role' });
      }
      const updated = await prisma.user.update({
        where: { id: req.params.id },
        data: { role: req.body.role },
        select: { id: true, email: true, role: true }
      });
      res.json({ success: true, data: { user: updated } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// Toggle user active status
router.put('/users/:id/toggle-active',
  requireAdmin,
  auditLog('TOGGLE_USER_STATUS', 'users'),
  async (req, res) => {
    try {
      if (req.params.id === req.user.id) {
        return res.status(400).json({ success: false, error: 'Cannot deactivate yourself' });
      }
      const user = await prisma.user.findUnique({ where: { id: req.params.id } });
      if (!user) return res.status(404).json({ success: false, error: 'User not found' });

      const updated = await prisma.user.update({
        where: { id: req.params.id },
        data: { isActive: !user.isActive },
        select: { id: true, email: true, isActive: true }
      });
      res.json({ success: true, data: { user: updated } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// Delete user (soft delete)
router.delete('/users/:id',
  requireAdmin,
  auditLog('DELETE_USER', 'users'),
  async (req, res) => {
    try {
      if (req.params.id === req.user.id) {
        return res.status(400).json({ success: false, error: 'Cannot delete yourself' });
      }
      await prisma.user.update({
        where: { id: req.params.id },
        data: { deletedAt: new Date(), isActive: false }
      });
      res.json({ success: true, message: 'User account deleted' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ─── Audit Logs ────────────────────────────────────────────────
router.get('/audit-logs', requireAdmin, async (req, res) => {
  try {
    const { userId, action, resource, page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      ...(userId && { userId }),
      ...(action && { action: { contains: action, mode: 'insensitive' } }),
      ...(resource && { resource }),
    };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { user: { select: { email: true, fullName: true, role: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.auditLog.count({ where })
    ]);

    res.json({ success: true, data: { logs, pagination: { page: parseInt(page), total, pages: Math.ceil(total / parseInt(limit)) } } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ─── System Overview ───────────────────────────────────────────
router.get('/system', requireAdmin, async (req, res) => {
  try {
    const [
      userCount, reportCount, pendingCount, patrolCount, alertCount
    ] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.crimeReport.count({ where: { deletedAt: null } }),
      prisma.crimeReport.count({ where: { status: 'PENDING', deletedAt: null } }),
      prisma.patrolUnit.count(),
      prisma.alert.count({ where: { isActive: true } }),
    ]);

    res.json({
      success: true,
      data: {
        system: {
          users: userCount,
          reports: reportCount,
          pending: pendingCount,
          patrols: patrolCount,
          activeAlerts: alertCount,
          version: '2.0.0',
          uptime: process.uptime(),
          nodeVersion: process.version,
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ─── Category Management ───────────────────────────────────────
router.get('/categories', requirePolice, async (req, res) => {
  try {
    const categories = await prisma.crimeCategory.findMany({
      include: { _count: { select: { reports: true } } },
      orderBy: { name: 'asc' }
    });
    res.json({ success: true, data: { categories } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/categories',
  requireAdmin,
  [body('name').trim().notEmpty(), body('defaultSeverity').isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])],
  validate,
  async (req, res) => {
    try {
      const { name, description, icon, defaultSeverity, parentId } = req.body;
      const category = await prisma.crimeCategory.create({
        data: { name, description, icon, defaultSeverity, parentId: parentId || null }
      });
      res.status(201).json({ success: true, data: { category } });
    } catch (error) {
      if (error.code === 'P2002') return res.status(409).json({ success: false, error: 'Category name already exists' });
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ─── Notifications ─────────────────────────────────────────────
router.get('/notifications', authenticate, async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    res.json({ success: true, data: { notifications } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/notifications/read-all', authenticate, async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, isRead: false },
      data: { isRead: true }
    });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
