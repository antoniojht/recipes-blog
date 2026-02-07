/**
 * Base class for all domain-level errors.
 * Domain errors represent violations of business rules or invariants.
 */
class DomainError extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = DomainError;
