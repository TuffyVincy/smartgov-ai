import { env } from '../config/env.js';

/**
 * Operational error class carrying HTTP status code and optional validation details.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

/**
 * Handles unmatched API endpoints using REST 404 format.
 */
export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Centralized Express error handler preventing raw stack leaks in production.
 */
export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  const payload = {
    success: false,
    message: err.message || 'Internal server error',
  };

  if (err.details) {
    payload.errors = err.details;
  }

  if (env.nodeEnv === 'development' && !err.isOperational) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}
