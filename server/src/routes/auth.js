// ============================================================
// routes/auth.js — Authentication API Routes
// POST /api/auth/register
// POST /api/auth/login
// POST /api/auth/refresh
// POST /api/auth/logout
// GET  /api/auth/me
// ============================================================
const express = require('express');
const { body } = require('express-validator');
const authService = require('../services/authService');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const prisma = require('../lib/prisma');

const router = express.Router();

// ─── REGISTER ────────────────────────────────────────────────
router.post('/register',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[A-Za-z])(?=.*\d)/).withMessage('Password must contain letters and numbers'),
    body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Full name is required (2-100 chars)'),
    body('phone').optional().isMobilePhone().withMessage('Invalid phone number'),
  ],
  validate,
  async (req, res) => {
    try {
      const { email, password, fullName, phone } = req.body;
      const result = await authService.register({ email, password, fullName, phone });
      
      res.status(201).json({
        success: true,
        message: 'Account created successfully',
        data: {
          user: result.user,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        }
      });
    } catch (error) {
      const status = error.message.includes('already exists') ? 409 : 500;
      res.status(status).json({ success: false, error: error.message });
    }
  }
);

// ─── LOGIN ────────────────────────────────────────────────────
router.post('/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  validate,
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const result = await authService.login({
        email,
        password,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: result.user,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        }
      });
    } catch (error) {
      res.status(401).json({ success: false, error: error.message });
    }
  }
);

// ─── REFRESH TOKEN ─────────────────────────────────────────────
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, error: 'Refresh token required' });
    }

    const result = await authService.refresh(refreshToken);
    res.json({
      success: true,
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user: result.user,
      }
    });
  } catch (error) {
    res.status(401).json({ success: false, error: error.message });
  }
});

// ─── LOGOUT ───────────────────────────────────────────────────
router.post('/logout', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    await authService.logout(refreshToken);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.json({ success: true, message: 'Logged out' }); // Always succeed
  }
});

// ─── GET CURRENT USER ─────────────────────────────────────────
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true, email: true, fullName: true, phone: true,
        role: true, isActive: true, avatarUrl: true,
        badgeNumber: true, department: true, lastLoginAt: true, createdAt: true,
        _count: { select: { reportedBy: true } }
      }
    });
    
    res.json({ success: true, data: { user } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ─── UPDATE PROFILE ───────────────────────────────────────────
router.put('/me',
  authenticate,
  [
    body('fullName').optional().trim().isLength({ min: 2, max: 100 }),
    body('phone').optional().isMobilePhone(),
  ],
  validate,
  async (req, res) => {
    try {
      const { fullName, phone } = req.body;
      const updated = await prisma.user.update({
        where: { id: req.user.id },
        data: { 
          ...(fullName && { fullName }),
          ...(phone && { phone }),
        },
        select: { id: true, email: true, fullName: true, phone: true, role: true }
      });
      
      res.json({ success: true, data: { user: updated } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

module.exports = router;
