const { BusinessRuleViolation } = require('../../shared/errors');

/**
 * Thrown when attempting to create a user with duplicate email or username
 */
class DuplicateUserError extends BusinessRuleViolation {
  constructor(field, value) {
    super(`A user with this ${field} already exists: ${value}`);
    this.field = field;
    this.value = value;
  }
}

module.exports = DuplicateUserError;
