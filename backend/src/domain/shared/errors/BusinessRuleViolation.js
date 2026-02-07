const DomainError = require('./DomainError');

/**
 * Thrown when a business rule is violated.
 * Examples: user cannot self-follow, only admin can approve blogs, etc.
 */
class BusinessRuleViolation extends DomainError {
  constructor(message) {
    super(message);
  }
}

module.exports = BusinessRuleViolation;
