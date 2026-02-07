const { ValidationError } = require('../../shared/errors');

/**
 * UserStatus Value Object
 * Represents a user's account status.
 *
 * Statuses:
 * - active: Normal active account
 * - suspended: Temporarily suspended (can be reactivated)
 * - banned: Permanently banned
 */
class UserStatus {
  static ACTIVE = 'active';
  static SUSPENDED = 'suspended';
  static BANNED = 'banned';

  static VALID_STATUSES = [
    UserStatus.ACTIVE,
    UserStatus.SUSPENDED,
    UserStatus.BANNED,
  ];

  constructor(value) {
    if (!UserStatus.VALID_STATUSES.includes(value)) {
      throw new ValidationError(
        `Invalid user status: ${value}. Must be one of: ${UserStatus.VALID_STATUSES.join(', ')}`,
        'status'
      );
    }
    this.value = value;
  }

  static fromString(value) {
    return new UserStatus(value);
  }

  static active() {
    return new UserStatus(UserStatus.ACTIVE);
  }

  static suspended() {
    return new UserStatus(UserStatus.SUSPENDED);
  }

  static banned() {
    return new UserStatus(UserStatus.BANNED);
  }

  isActive() {
    return this.value === UserStatus.ACTIVE;
  }

  isSuspended() {
    return this.value === UserStatus.SUSPENDED;
  }

  isBanned() {
    return this.value === UserStatus.BANNED;
  }

  /**
   * Check if user can perform actions
   */
  canPerformActions() {
    return this.isActive();
  }

  /**
   * Check if user can login
   */
  canLogin() {
    return this.isActive();
  }

  toString() {
    return this.value;
  }

  equals(other) {
    return other instanceof UserStatus && this.value === other.value;
  }
}

module.exports = UserStatus;
