// ============================================================
// middleware/validate.js — Input validation & sanitization
// ============================================================
const { validationResult } = require('express-validator');

/**
 * Run validators and return 400 if there are errors
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
};

module.exports = { validate };
