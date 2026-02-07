const DomainError = require('./DomainError');

/**
 * Thrown when domain validation rules are violated.
 * Examples: invalid email format, empty required field, etc.
 */
class ValidationError extends DomainError {
  constructor(message, field = null) {
    super(message);
    this.field = field;
  }
}

module.exports = ValidationError;
