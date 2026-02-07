const { DomainError } = require('../../shared/errors');

/**
 * Thrown when a blog is not found in the repository
 */
class BlogNotFoundError extends DomainError {
  constructor(identifier) {
    super(`Blog not found: ${identifier}`);
    this.identifier = identifier;
  }
}

module.exports = BlogNotFoundError;
