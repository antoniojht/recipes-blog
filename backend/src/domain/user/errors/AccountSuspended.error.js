const { BusinessRuleViolation } = require('../../shared/errors');

/**
 * Thrown when a suspended or banned user attempts to perform an action
 */
class AccountSuspendedError extends BusinessRuleViolation {
  constructor(status) {
    super(`Account is ${status}. Please contact support.`);
    this.status = status;
  }
}

module.exports = AccountSuspendedError;
