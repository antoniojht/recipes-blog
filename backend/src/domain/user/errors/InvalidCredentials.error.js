const { BusinessRuleViolation } = require('../../shared/errors');

/**
 * Thrown when login credentials are invalid
 */
class InvalidCredentialsError extends BusinessRuleViolation {
  constructor() {
    super('Invalid email or password');
  }
}

module.exports = InvalidCredentialsError;
