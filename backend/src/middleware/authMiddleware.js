import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { usersStore } from '../config/dataStore.js';
import { AppError } from './errorMiddleware.js';

/**
 * Verifies Bearer JWT token and attaches active user context to req.user.
 */
export function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required. Provide a Bearer token.', 401));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(new AppError('Authentication token is missing.', 401));
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret, {
      algorithms: ['HS256'],
    });
    const user = usersStore.find((u) => u.id === decoded.sub);

    if (!user) {
      return next(new AppError('Account associated with this token no longer exists.', 401));
    }
    if (!user.isActive) {
      return next(new AppError('Account is suspended. Contact the administrator.', 403));
    }

    req.user = {
      id: user.id,
      role: user.role,
      department: user.department,
      email: user.email,
      fullName: user.fullName,
    };
    return next();
  } catch {
    return next(new AppError('Invalid or expired authentication token.', 401));
  }
}

/**
 * Role-Based Access Control (RBAC) middleware restricting routes to specified roles.
 */
export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Forbidden: Requires role [${allowedRoles.join(', ')}].`,
          403
        )
      );
    }
    return next();
  };
}
