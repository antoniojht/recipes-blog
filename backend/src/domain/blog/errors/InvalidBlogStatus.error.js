const { BusinessRuleViolation } = require('../../shared/errors');

/**
 * Thrown when an invalid blog status transition is attempted
 */
class InvalidBlogStatusError extends BusinessRuleViolation {
  constructor(currentStatus, attemptedStatus) {
    super(`Cannot transition blog from ${currentStatus} to ${attemptedStatus}`);
    this.currentStatus = currentStatus;
    this.attemptedStatus = attemptedStatus;
  }
}

module.exports = InvalidBlogStatusError;
