const { BusinessRuleViolation } = require('../../shared/errors');

/**
 * Thrown when a user attempts an action they're not authorized to perform on a blog
 */
class UnauthorizedBlogAccessError extends BusinessRuleViolation {
  constructor(action, userId = null) {
    super(`You are not authorized to ${action} this blog`);
    this.action = action;
    this.userId = userId;
  }
}

module.exports = UnauthorizedBlogAccessError;
