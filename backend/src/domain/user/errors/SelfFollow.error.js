const { BusinessRuleViolation } = require('../../shared/errors');

/**
 * Thrown when a user attempts to follow themselves
 */
class SelfFollowError extends BusinessRuleViolation {
  constructor() {
    super('You cannot follow yourself');
  }
}

module.exports = SelfFollowError;
