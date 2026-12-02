import { AppError } from './errorMiddleware.js';

/**
 * Declarative request validation middleware checking req.body against field rules.
 */
export function validateBody(validatorFn) {
  return (req, _res, next) => {
    const errors = validatorFn(req.body || {});
    if (errors.length > 0) {
      return next(new AppError('Validation failed', 400, errors));
    }
    return next();
  };
}
