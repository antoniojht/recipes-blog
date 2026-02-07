const ApplicationError = require('./ApplicationError');

/**
 * Thrown when a requested resource is not found.
 * Maps to HTTP 404 Not Found.
 */
class NotFoundError extends ApplicationError {
  constructor(message = 'Resource not found', resource = null) {
    super(message, 404);
    this.resource = resource;
  }
}

module.exports = NotFoundError;
