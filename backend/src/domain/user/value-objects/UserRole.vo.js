const { ValidationError } = require('../../shared/errors');

/**
 * UserRole Value Object
 * Represents a user's role in the system.
 *
 * Roles:
 * - user: Regular user (default)
 * - admin: Administrator with full permissions
 */
class UserRole {
  static USER = 'user';
  static ADMIN = 'admin';

  static VALID_ROLES = [UserRole.USER, UserRole.ADMIN];

  constructor(value) {
    if (!UserRole.VALID_ROLES.includes(value)) {
      throw new ValidationError(
        `Invalid user role: ${value}. Must be one of: ${UserRole.VALID_ROLES.join(', ')}`,
        'role'
      );
    }
    this.value = value;
  }

  static fromString(value) {
    return new UserRole(value);
  }

  static user() {
    return new UserRole(UserRole.USER);
  }

  static admin() {
    return new UserRole(UserRole.ADMIN);
  }

  isUser() {
    return this.value === UserRole.USER;
  }

  isAdmin() {
    return this.value === UserRole.ADMIN;
  }

  toString() {
    return this.value;
  }

  equals(other) {
    return other instanceof UserRole && this.value === other.value;
  }
}

module.exports = UserRole;
