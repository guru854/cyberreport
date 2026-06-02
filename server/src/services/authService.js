// ============================================================
// services/authService.js — Authentication Business Logic
// ============================================================
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');
const prisma = require('../lib/prisma');

/**
 * Generate access + refresh token pair for a user
 */
function generateTokens(userId, role) {
  const accessToken = jwt.sign(
    { userId, role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  const refreshToken = jwt.sign(
    { userId, role, jti: uuidv4() },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiresIn }
  );

  return { accessToken, refreshToken };
}

/**
 * Register a new user
 */
async function register({ email, password, fullName, phone, role = 'CITIZEN' }) {
  // Check if user exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, config.bcrypt.saltRounds);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName,
      phone,
      role: role === 'POLICE' ? 'CITIZEN' : role, // Security: prevent self-promoting to POLICE
    },
    select: { id: true, email: true, fullName: true, role: true, createdAt: true }
  });

  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(user.id, user.role);
  
  // Store refresh token
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } });

  // Audit log
  await prisma.auditLog.create({
    data: { userId: user.id, action: 'USER_REGISTERED', resource: 'users', resourceId: user.id }
  });

  return { user, accessToken, refreshToken };
}

/**
 * Login with email + password
 */
async function login({ email, password, ipAddress, userAgent }) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, fullName: true, role: true, passwordHash: true, isActive: true, deletedAt: true }
  });

  if (!user || user.deletedAt) {
    throw new Error('Invalid email or password.');
  }

  if (!user.isActive) {
    throw new Error('Account is deactivated. Contact support.');
  }

  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) {
    throw new Error('Invalid email or password.');
  }

  const { accessToken, refreshToken } = generateTokens(user.id, user.role);

  // Store refresh token
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } });

  // Update last login
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'USER_LOGIN',
      resource: 'auth',
      details: { ipAddress, userAgent }
    }
  });

  const { passwordHash, ...safeUser } = user;
  return { user: safeUser, accessToken, refreshToken };
}

/**
 * Refresh access token using refresh token
 */
async function refresh(refreshToken) {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
  } catch (e) {
    throw new Error('Invalid or expired refresh token.');
  }

  const storedToken = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
  if (!storedToken || storedToken.expiresAt < new Date()) {
    throw new Error('Refresh token expired. Please log in again.');
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: { id: true, email: true, fullName: true, role: true, isActive: true }
  });

  if (!user || !user.isActive) {
    throw new Error('Account not found or deactivated.');
  }

  // Rotate: delete old, issue new
  await prisma.refreshToken.delete({ where: { token: refreshToken } });
  const tokens = generateTokens(user.id, user.role);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  await prisma.refreshToken.create({ data: { token: tokens.refreshToken, userId: user.id, expiresAt } });

  return { user, ...tokens };
}

/**
 * Logout — invalidate refresh token
 */
async function logout(refreshToken) {
  if (refreshToken) {
    await prisma.refreshToken.deleteMany({ where: { token: refreshToken } }).catch(() => {});
  }
}

module.exports = { register, login, refresh, logout, generateTokens };
