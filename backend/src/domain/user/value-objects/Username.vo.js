const { ValidationError } = require('../../shared/errors');

/**
 * Username Value Object
 * Represents a unique username.
 *
 * Rules:
 * - 3-30 characters
 * - Alphanumeric + underscores only
 * - Must start with letter
 * - Case-insensitive (stored as lowercase)
 */
class Username {
  constructor(value) {
    this.validate(value);
    this.value = value.toLowerCase().trim();
  }

  validate(value) {
    if (!value || typeof value !== 'string') {
      throw new ValidationError('Username must be a non-empty string', 'username');
    }

    const trimmed = value.trim();

    if (trimmed.length < 3) {
      throw new ValidationError('Username must be at least 3 characters', 'username');
    }

    if (trimmed.length > 30) {
      throw new ValidationError('Username cannot exceed 30 characters', 'username');
    }

    // Must start with letter, then alphanumeric + underscores
    const usernameRegex = /^[a-zA-Z][a-zA-Z0-9_]*$/;
    if (!usernameRegex.test(trimmed)) {
      throw new ValidationError(
        'Username must start with a letter and contain only letters, numbers, and underscores',
        'username'
      );
    }
  }

  static fromString(value) {
    return new Username(value);
  }

  toString() {
    return this.value;
  }

  equals(other) {
    return other instanceof Username && this.value === other.value;
  }
}

module.exports = Username;
