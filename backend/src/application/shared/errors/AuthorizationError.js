const ApplicationError = require('./ApplicationError');

/**
 * Thrown when a user is not authorized to perform an action.
 * Maps to HTTP 403 Forbidden.
 */
class AuthorizationError extends ApplicationError {
  constructor(message = 'You are not authorized to perform this action') {
    super(message, 403);
  }
}

module.exports = AuthorizationError;
