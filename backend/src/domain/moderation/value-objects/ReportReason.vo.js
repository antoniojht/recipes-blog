const ValidationError = require('../../shared/errors/ValidationError');

/**
 * ReportReason Value Object
 *
 * Represents the reason for reporting content.
 */
class ReportReason {
  static SPAM = 'spam';
  static INAPPROPRIATE = 'inappropriate';
  static HARASSMENT = 'harassment';
  static COPYRIGHT = 'copyright';
  static MISINFORMATION = 'misinformation';
  static OTHER = 'other';

  static VALID_REASONS = [
    ReportReason.SPAM,
    ReportReason.INAPPROPRIATE,
    ReportReason.HARASSMENT,
    ReportReason.COPYRIGHT,
    ReportReason.MISINFORMATION,
    ReportReason.OTHER,
  ];

  constructor(value) {
    if (!ReportReason.VALID_REASONS.includes(value)) {
      throw new ValidationError(
        `Invalid report reason: ${value}. Must be one of: ${ReportReason.VALID_REASONS.join(', ')}`,
        'reason'
      );
    }
    this.value = value;
    Object.freeze(this);
  }

  static fromString(value) {
    return new ReportReason(value);
  }

  toString() {
    return this.value;
  }

  equals(other) {
    return other instanceof ReportReason && other.value === this.value;
  }
}

module.exports = ReportReason;
