// ============================================================
// config/index.js — Centralised configuration
// ============================================================
require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  database: {
    url: process.env.DATABASE_URL || 'postgresql://shieldpulse:shieldpulse@localhost:5432/shieldpulse',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'shieldpulse-dev-secret-change-in-production',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'shieldpulse-refresh-dev-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },

  upload: {
    dir: process.env.UPLOAD_DIR || './uploads',
    maxSize: parseInt(process.env.MAX_FILE_SIZE || '52428800'), // 50MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  },

  ml: {
    serviceUrl: process.env.ML_SERVICE_URL || 'http://localhost:8000',
    timeout: parseInt(process.env.ML_TIMEOUT || '10000'),
  },

  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    authMax: 20,
    apiMax: 500,
    uploadMax: 20,
  },

  bcrypt: {
    saltRounds: 12,
  },
};
