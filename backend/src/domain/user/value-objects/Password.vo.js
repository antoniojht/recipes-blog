const bcrypt = require('bcryptjs');
const { ValidationError } = require('../../shared/errors');

/**
 * Password Value Object
 * Represents a hashed password with validation rules.
 *
 * Rules:
 * - Minimum 6 characters (plaintext)
 * - Automatically hashed with bcrypt
 * - Never stored in plaintext
 */
class Password {
  constructor(hashedValue) {
    // Constructor receives already hashed value
    this.hashedValue = hashedValue;
  }

  /**
   * Create Password from plaintext (hashes it)
   */
  static async fromPlaintext(plaintext) {
    if (!plaintext || typeof plaintext !== 'string') {
      throw new ValidationError('Password must be a non-empty string', 'password');
    }

    if (plaintext.length < 6) {
      throw new ValidationError('Password must be at least 6 characters', 'password');
    }

    if (plaintext.length > 128) {
      throw new ValidationError('Password cannot exceed 128 characters', 'password');
    }

    const hashedValue = await bcrypt.hash(plaintext, 10);
    return new Password(hashedValue);
  }

  /**
   * Create Password from already hashed value (from DB)
   */
  static fromHash(hashedValue) {
    if (!hashedValue || typeof hashedValue !== 'string') {
      throw new ValidationError('Invalid hashed password', 'password');
    }
    return new Password(hashedValue);
  }

  /**
   * Compare plaintext password with hashed value
   */
  async compare(plaintext) {
    return await bcrypt.compare(plaintext, this.hashedValue);
  }

  /**
   * Get hashed value for storage
   */
  toString() {
    return this.hashedValue;
  }

  /**
   * Check if password needs rehashing (e.g., bcrypt rounds changed)
   */
  needsRehash(rounds = 10) {
    try {
      const currentRounds = bcrypt.getRounds(this.hashedValue);
      return currentRounds < rounds;
    } catch (error) {
      return true; // Invalid hash, needs rehash
    }
  }
}

module.exports = Password;
