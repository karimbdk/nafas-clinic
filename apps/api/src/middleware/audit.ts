// ═══════════════════════════════════════════════════════════════
// Audit Logging Middleware
// ═══════════════════════════════════════════════════════════════

import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import prisma from '../config/database';

/**
 * Log an activity for audit purposes
 */
export const logActivity = async (
  userId: string | undefined,
  action: string,
  entityType?: string,
  entityId?: string,
  details?: Record<string, unknown>,
  req?: AuthRequest,
) => {
  try {
    await prisma.activityLog.create({
      data: {
        userId: userId || null,
        action,
        entityType,
        entityId,
        details: details ? JSON.stringify(details) : null,
        ipAddress: req?.ip || req?.socket.remoteAddress || null,
        userAgent: req?.headers['user-agent'] || null,
      },
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
    // Don't throw — audit logging should never break the request
  }
};

/**
 * Middleware to automatically log certain actions
 */
export const auditMiddleware = (action: string, entityType?: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    // Log after response is sent
    const originalSend = res.json.bind(res);
    res.json = (body: unknown) => {
      // Only log successful mutations
      if (res.statusCode >= 200 && res.statusCode < 300 && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
        const entityId = req.params.id || (body as Record<string, unknown>)?.data?.id as string;
        logActivity(req.user?.id, action, entityType, entityId, undefined, req);
      }
      return originalSend(body);
    };
    next();
  };
};
