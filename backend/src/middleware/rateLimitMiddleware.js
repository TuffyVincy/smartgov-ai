import { AppError } from './errorMiddleware.js';

/**
 * Lightweight sliding-window in-memory rate limiter for auth and AI endpoints.
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxRequests = 60,
  message = 'Too many requests. Please try again later.',
} = {}) {
  const hits = new Map();

  return (req, res, next) => {
    const key = `${req.ip || 'unknown'}:${req.baseUrl}`;
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((ts) => now - ts < windowMs);

    if (recent.length >= maxRequests) {
      res.setHeader('Retry-After', Math.ceil(windowMs / 1000));
      return next(new AppError(message, 429));
    }

    recent.push(now);
    hits.set(key, recent);
    return next();
  };
}
