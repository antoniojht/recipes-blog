const { ValidationError } = require('../../shared/errors');

/**
 * Email Value Object
 * Represents a validated email address.
 *
 * Rules:
 * - Must be valid email format
 * - Case-insensitive (stored as lowercase)
 * - Max length: 254 characters (RFC 5321)
 */
class Email {
  constructor(value) {
    this.validate(value);
    this.value = value.toLowerCase().trim();
  }

  validate(value) {
    if (!value || typeof value !== 'string') {
      throw new ValidationError('Email must be a non-empty string', 'email');
    }

    const trimmed = value.trim();

    if (trimmed.length === 0) {
      throw new ValidationError('Email cannot be empty', 'email');
    }

    if (trimmed.length > 254) {
      throw new ValidationError('Email cannot exceed 254 characters', 'email');
    }

    // RFC 5322 compliant regex (simplified)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      throw new ValidationError('Invalid email format', 'email');
    }
  }

  static fromString(value) {
    return new Email(value);
  }

  toString() {
    return this.value;
  }

  equals(other) {
    return other instanceof Email && this.value === other.value;
  }

  /**
   * Get domain part of email
   */
  getDomain() {
    return this.value.split('@')[1];
  }

  /**
   * Get local part of email
   */
  getLocalPart() {
    return this.value.split('@')[0];
  }
}

module.exports = Email;
