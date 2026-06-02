// ============================================================
// middleware/audit.js — Audit logging middleware
// ============================================================
const prisma = require('../lib/prisma');

/**
 * Log an admin/system action to audit_logs table
 */
const auditLog = (action, resource) => async (req, res, next) => {
  // Store original json method to intercept response
  const originalJson = res.json.bind(res);
  
  res.json = (body) => {
    // Log only successful operations
    if (res.statusCode < 400 && req.user) {
      prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action,
          resource,
          resourceId: req.params?.id || body?.data?.id || null,
          details: {
            method: req.method,
            path: req.path,
            query: req.query,
            body: sanitizeBody(req.body),
          },
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.headers['user-agent'],
        }
      }).catch(err => console.error('Audit log error:', err));
    }
    return originalJson(body);
  };
  
  next();
};

/**
 * Remove sensitive fields from body before logging
 */
function sanitizeBody(body) {
  if (!body) return null;
  const { password, passwordHash, token, refreshToken, ...safe } = body;
  return safe;
}

module.exports = { auditLog };
