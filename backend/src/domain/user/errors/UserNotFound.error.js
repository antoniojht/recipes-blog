const { DomainError } = require('../../shared/errors');

/**
 * Thrown when a user is not found in the repository
 */
class UserNotFoundError extends DomainError {
  constructor(identifier) {
    super(`User not found: ${identifier}`);
    this.identifier = identifier;
  }
}

module.exports = UserNotFoundError;
