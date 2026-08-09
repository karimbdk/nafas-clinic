// ═══════════════════════════════════════════════════════════════
// Role-Based Access Control (RBAC) Middleware
// ═══════════════════════════════════════════════════════════════

import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

/**
 * Require specific role(s)
 */
export const requireRole = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Insufficient role permissions' });
    }
    next();
  };
};

/**
 * Require specific permission(s) — ALL must be present
 */
export const requirePermission = (...permissions: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    // Admin bypasses permission checks
    if (req.user.role === 'admin') {
      return next();
    }
    const hasAll = permissions.every((p) => req.user!.permissions.includes(p));
    if (!hasAll) {
      return res.status(403).json({
        success: false,
        error: 'Missing required permissions',
        required: permissions,
      });
    }
    next();
  };
};

/**
 * Require ANY of the specified permissions
 */
export const requireAnyPermission = (...permissions: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    if (req.user.role === 'admin') {
      return next();
    }
    const hasAny = permissions.some((p) => req.user!.permissions.includes(p));
    if (!hasAny) {
      return res.status(403).json({
        success: false,
        error: 'Missing required permissions',
        required: permissions,
      });
    }
    next();
  };
};
