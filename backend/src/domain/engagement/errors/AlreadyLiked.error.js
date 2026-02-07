const { BusinessRuleViolation } = require('../../shared/errors');

/**
 * Thrown when attempting to like something that's already liked
 */
class AlreadyLikedError extends BusinessRuleViolation {
  constructor(targetType = 'content') {
    super(`You have already liked this ${targetType}`);
    this.targetType = targetType;
  }
}

module.exports = AlreadyLikedError;
