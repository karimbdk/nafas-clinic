// ═══════════════════════════════════════════════════════════════
// JWT Authentication Middleware
// ═══════════════════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authConfig } from '../config/auth';
import prisma from '../config/database';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    permissions: string[];
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, authConfig.jwtSecret) as {
      userId: string;
      email: string;
      role: string;
    };

    // Fetch user with permissions
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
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
      return res.status(401).json({ success: false, error: 'User not found or inactive' });
    }

    // Merge role permissions + user-specific overrides
    const rolePerms = user.role.rolePermissions.map((rp) => rp.permission.code);
    const userGranted = user.userPermissions.filter((up) => up.granted).map((up) => up.permission.code);
    const userDenied = user.userPermissions.filter((up) => !up.granted).map((up) => up.permission.code);
    const permissions = [...new Set([...rolePerms, ...userGranted])].filter((p) => !userDenied.includes(p));

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role.name,
      permissions,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ success: false, error: 'Token expired' });
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ success: false, error: 'Invalid token' });
    }
    return res.status(500).json({ success: false, error: 'Authentication error' });
  }
};

// Optional auth — doesn't fail if no token, but populates user if present
export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, authConfig.jwtSecret) as { userId: string; email: string; role: string };
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        include: { role: true },
      });
      if (user && user.isActive) {
        req.user = { id: user.id, email: user.email, role: user.role.name, permissions: [] };
      }
    }
  } catch {
    // Silently ignore auth errors for optional auth
  }
  next();
};
