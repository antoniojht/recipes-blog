const { DomainError, ValidationError, BusinessRuleViolation } = require('../../../domain/shared/errors');
const { ApplicationError } = require('../../../application/shared/errors');

/**
 * Enhanced error handler middleware for the hexagonal architecture.
 *
 * Converts various error types to appropriate HTTP responses:
 * - Domain errors (ValidationError, BusinessRuleViolation) → 400 Bad Request
 * - Application errors (NotFoundError, AuthorizationError) → specific status codes
 * - Legacy plain object errors → backward compatible handling
 * - Mongoose validation errors → 400 with field details
 * - Unknown errors → 500 Internal Server Error
 */
const errorHandler = (err, req, res, next) => {
  // Log error for debugging (in production, use structured logging like Winston)
  console.error('Error occurred:', {
    name: err.name,
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  // Domain Layer Errors
  if (err instanceof ValidationError) {
    return res.status(400).json({
      message: err.message,
      field: err.field,
    });
  }

  if (err instanceof BusinessRuleViolation) {
    return res.status(400).json({
      message: err.message,
    });
  }

  if (err instanceof DomainError) {
    return res.status(400).json({
      message: err.message,
    });
  }

  // Application Layer Errors
  if (err instanceof ApplicationError) {
    return res.status(err.statusCode).json({
      message: err.message,
    });
  }

  // Mongoose Validation Errors
  if (err.name === 'ValidationError' && err.errors) {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      message: messages.join(', '),
    });
  }

  // Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      message: 'Invalid ID format',
    });
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      message: 'Invalid token',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      message: 'Token expired',
    });
  }

  // Legacy error format (backward compatibility)
  // Old code might throw { statusCode: 404, message: '...' }
  if (err.statusCode && err.message) {
    return res.status(err.statusCode).json({
      message: err.message,
    });
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(400).json({
      message: `A record with this ${field} already exists`,
    });
  }

  // Default: Internal Server Error
  res.status(500).json({
    message: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error',
  });
};

module.exports = errorHandler;
