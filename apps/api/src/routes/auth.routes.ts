// ═══════════════════════════════════════════════════════════════
// Auth Routes — Login, Logout, Refresh, Profile
// ═══════════════════════════════════════════════════════════════

import { Router, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import prisma from '../config/database';
import { authConfig } from '../config/auth';
import { authenticate, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { logActivity } from '../middleware/audit';

const router = Router();

// ─── Validation Schemas ─────────────────────────────
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const refreshSchema = z.object({
  refreshToken: z.string(),
});

// ─── Login ──────────────────────────────────────────
router.post('/login', validate(loginSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        role: {
          include: {
            rolePermissions: {
              include: { permission: true },
            },
          },
        },
        userPermissions: {
          include: { permission: true },
        },
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Build permissions
    const rolePerms = user.role.rolePermissions.map((rp) => rp.permission.code);
    const userGranted = user.userPermissions.filter((up) => up.granted).map((up) => up.permission.code);
    const userDenied = user.userPermissions.filter((up) => !up.granted).map((up) => up.permission.code);
    const permissions = [...new Set([...rolePerms, ...userGranted])].filter((p) => !userDenied.includes(p));

    // Generate tokens
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role.name },
      authConfig.jwtSecret,
      { expiresIn: authConfig.jwtExpiresIn }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      authConfig.jwtRefreshSecret,
      { expiresIn: authConfig.jwtRefreshExpiresIn }
    );

    // Store refresh token
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await logActivity(user.id, 'auth.login', 'user', user.id, undefined, req);

    return res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          firstNameAr: user.firstNameAr,
          lastNameAr: user.lastNameAr,
          avatarUrl: user.avatarUrl,
          role: user.role.name,
          permissions,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, error: 'Login failed' });
  }
});

// ─── Refresh Token ──────────────────────────────────
router.post('/refresh', validate(refreshSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { refreshToken } = req.body;

    const decoded = jwt.verify(refreshToken, authConfig.jwtRefreshSecret) as { userId: string };

    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: { include: { role: true } } },
    });

    if (!storedToken || storedToken.revokedAt || storedToken.expiresAt < new Date()) {
      return res.status(401).json({ success: false, error: 'Invalid refresh token' });
    }

    // Revoke old token
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });

    // Generate new tokens
    const newAccessToken = jwt.sign(
      { userId: decoded.userId, email: storedToken.user.email, role: storedToken.user.role.name },
      authConfig.jwtSecret,
      { expiresIn: authConfig.jwtExpiresIn }
    );

    const newRefreshToken = jwt.sign(
      { userId: decoded.userId },
      authConfig.jwtRefreshSecret,
      { expiresIn: authConfig.jwtRefreshExpiresIn }
    );

    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: decoded.userId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return res.json({
      success: true,
      data: { accessToken: newAccessToken, refreshToken: newRefreshToken },
    });
  } catch {
    return res.status(401).json({ success: false, error: 'Invalid refresh token' });
  }
});

// ─── Logout ─────────────────────────────────────────
router.post('/logout', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    // Revoke all refresh tokens for user
    await prisma.refreshToken.updateMany({
      where: { userId: req.user!.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await logActivity(req.user!.id, 'auth.logout', 'user', req.user!.id, undefined, req);

    return res.json({ success: true, message: 'Logged out successfully' });
  } catch {
    return res.status(500).json({ success: false, error: 'Logout failed' });
  }
});

// ─── Get Current User ───────────────────────────────
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        role: true,
        patient: true,
        specialist: true,
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    return res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        firstNameAr: user.firstNameAr,
        lastNameAr: user.lastNameAr,
        avatarUrl: user.avatarUrl,
        role: user.role.name,
        permissions: req.user!.permissions,
        patientId: user.patient?.id,
        specialistId: user.specialist?.id,
      },
    });
  } catch {
    return res.status(500).json({ success: false, error: 'Failed to get user' });
  }
});

export { router as authRoutes };
