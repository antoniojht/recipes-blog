/**
 * Base class for application-level errors.
 * Application errors represent issues at the use case/orchestration layer.
 */
class ApplicationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApplicationError;
