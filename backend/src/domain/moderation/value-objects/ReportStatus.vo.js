const ValidationError = require('../../shared/errors/ValidationError');

/**
 * ReportStatus Value Object
 *
 * Represents the status of a report.
 */
class ReportStatus {
  static PENDING = 'pending';
  static REVIEWING = 'reviewing';
  static RESOLVED = 'resolved';
  static DISMISSED = 'dismissed';

  static VALID_STATUSES = [
    ReportStatus.PENDING,
    ReportStatus.REVIEWING,
    ReportStatus.RESOLVED,
    ReportStatus.DISMISSED,
  ];

  constructor(value) {
    if (!ReportStatus.VALID_STATUSES.includes(value)) {
      throw new ValidationError(
        `Invalid report status: ${value}. Must be one of: ${ReportStatus.VALID_STATUSES.join(', ')}`,
        'status'
      );
    }
    this.value = value;
    Object.freeze(this);
  }

  static pending() {
    return new ReportStatus(ReportStatus.PENDING);
  }

  static reviewing() {
    return new ReportStatus(ReportStatus.REVIEWING);
  }

  static resolved() {
    return new ReportStatus(ReportStatus.RESOLVED);
  }

  static dismissed() {
    return new ReportStatus(ReportStatus.DISMISSED);
  }

  static fromString(value) {
    return new ReportStatus(value);
  }

  toString() {
    return this.value;
  }

  equals(other) {
    return other instanceof ReportStatus && other.value === this.value;
  }

  isPending() {
    return this.value === ReportStatus.PENDING;
  }

  isReviewing() {
    return this.value === ReportStatus.REVIEWING;
  }

  isResolved() {
    return this.value === ReportStatus.RESOLVED;
  }

  isDismissed() {
    return this.value === ReportStatus.DISMISSED;
  }

  isClosed() {
    return this.isResolved() || this.isDismissed();
  }
}

module.exports = ReportStatus;
