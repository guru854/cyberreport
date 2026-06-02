// ============================================================
// middleware/auth.js — JWT Authentication & RBAC Middleware
// ============================================================
const jwt = require('jsonwebtoken');
const config = require('../config');
const prisma = require('../lib/prisma');

/**
 * Verify JWT access token and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        error: 'Authentication required. Please provide a valid Bearer token.' 
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer '
    
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwt.secret);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({ 
          success: false, 
          error: 'Token expired. Please refresh your session.',
          code: 'TOKEN_EXPIRED'
        });
      }
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid token. Please log in again.' 
      });
    }

    // Fetch user from database to ensure they still exist and are active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, fullName: true, role: true, isActive: true, deletedAt: true }
    });

    if (!user || !user.isActive || user.deletedAt) {
      return res.status(401).json({ 
        success: false, 
        error: 'Account not found or deactivated.' 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({ success: false, error: 'Authentication service error.' });
  }
};

/**
 * Optional authentication — attaches user if token present, but doesn't block
 */
const optionalAuthenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(); // Continue without user
  }

  try {
    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, config.jwt.secret);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, fullName: true, role: true, isActive: true }
    });
    if (user && user.isActive) {
      req.user = user;
    }
  } catch (e) {
    // Ignore auth errors for optional routes
  }
  next();
};

/**
 * Role-based access control — require specific roles
 * Usage: requireRole('ADMIN') or requireRole(['POLICE', 'ADMIN'])
 */
const requireRole = (...roles) => {
  const allowedRoles = roles.flat();
  
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required.' });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        error: `Access denied. Required role: ${allowedRoles.join(' or ')}.` 
      });
    }
    
    next();
  };
};

// Convenience role middlewares
const requirePolice = requireRole('POLICE', 'ADMIN');
const requireAdmin = requireRole('ADMIN');
const requireCitizen = requireRole('CITIZEN', 'POLICE', 'ADMIN'); // Any authenticated user

module.exports = { 
  authenticate, 
  optionalAuthenticate,
  requireRole, 
  requirePolice, 
  requireAdmin, 
  requireCitizen 
};
