const { BusinessRuleViolation } = require('../../shared/errors');

/**
 * Thrown when attempting to unlike something that's not liked
 */
class NotLikedError extends BusinessRuleViolation {
  constructor(targetType = 'content') {
    super(`You have not liked this ${targetType}`);
    this.targetType = targetType;
  }
}

module.exports = NotLikedError;
