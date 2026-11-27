import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

/**
 * Returns the JWT signing secret.
 * In production (NODE_ENV=production), strictly enforces that a strong, unique
 * JWT_SECRET is configured in environment variables and prohibits insecure fallback.
 */
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  const isProduction = process.env.NODE_ENV === 'production';
  const isDefaultFallback = !secret || secret === 'sheks_lms_super_secret_jwt_key_2026_enterprise';

  if (isProduction && isDefaultFallback) {
    throw new Error(
      '[CRITICAL PRODUCTION ERROR] JWT_SECRET environment variable is missing, empty, or using the default fallback in production. A strong unique secret must be configured in production.'
    );
  }

  return secret || 'sheks_lms_super_secret_jwt_key_2026_enterprise';
}

export const JWT_SECRET = process.env.JWT_SECRET || 'sheks_lms_super_secret_jwt_key_2026_enterprise';

export interface AuthUser {
  userId: string;         // Preserved MongoDB user ID (e.g. 'user-hhusenappa')
  email: string;
  role: string;
  organizationId?: string | null;
  mongoUserId?: string;   // Explicit alias for MongoDB lookups
  prismaUserId?: string;  // Prisma SQLite UUID for Prisma queries
  prismaOrgId?: string | null;
  firstName?: string;
  lastName?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export const authenticateJWT = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Missing or invalid authorization header' },
    });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret) as AuthUser;
    
    // Normalize aliases
    if (!decoded.mongoUserId) {
      decoded.mongoUserId = decoded.userId;
    }
    
    req.user = decoded;
    next();
  } catch (err: any) {
    res.status(401).json({
      success: false,
      error: { code: 'TOKEN_INVALID', message: err?.message?.includes('CRITICAL PRODUCTION') ? err.message : 'Token is invalid or expired' },
    });
  }
};

export const requireRoles = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You do not have permission to access this resource' },
      });
      return;
    }
    next();
  };
};
