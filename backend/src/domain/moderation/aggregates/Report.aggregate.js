const ValidationError = require('../../shared/errors/ValidationError');
const BusinessRuleViolation = require('../../shared/errors/BusinessRuleViolation');
const ReportReason = require('../value-objects/ReportReason.vo');
const ReportStatus = require('../value-objects/ReportStatus.vo');

/**
 * Report Aggregate Root
 *
 * Domain logic for content reports.
 * Invariants:
 * - Cannot report your own content
 * - Cannot modify closed reports (resolved or dismissed)
 * - Must have valid reason
 */
class Report {
  constructor({
    id,
    reporterId,
    targetType, // 'blog' or 'comment' or 'user'
    targetId,
    targetOwnerId = null,
    reason,
    description = null,
    status,
    reviewerId = null,
    reviewNotes = null,
    createdAt = new Date(),
    updatedAt = new Date(),
  }) {
    this.id = id;
    this.reporterId = reporterId;
    this.targetType = targetType;
    this.targetId = targetId;
    this.targetOwnerId = targetOwnerId;
    this.reason = reason instanceof ReportReason ? reason : ReportReason.fromString(reason);
    this.description = description;
    this.status = status instanceof ReportStatus ? status : ReportStatus.fromString(status);
    this.reviewerId = reviewerId;
    this.reviewNotes = reviewNotes;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;

    this.validate();
    Object.seal(this);
  }

  /**
   * Validation
   */
  validate() {
    if (!this.reporterId) {
      throw new ValidationError('Reporter ID is required', 'reporterId');
    }

    if (!this.targetType || !['blog', 'comment', 'user'].includes(this.targetType)) {
      throw new ValidationError('Target type must be blog, comment, or user', 'targetType');
    }

    if (!this.targetId) {
      throw new ValidationError('Target ID is required', 'targetId');
    }

    // Business rule: Cannot report your own content
    if (this.targetOwnerId && this.reporterId === this.targetOwnerId) {
      throw new BusinessRuleViolation('Cannot report your own content');
    }
  }

  /**
   * Factory method to create a new report
   */
  static create({
    id,
    reporterId,
    targetType,
    targetId,
    targetOwnerId = null,
    reason,
    description = null,
  }) {
    return new Report({
      id,
      reporterId,
      targetType,
      targetId,
      targetOwnerId,
      reason,
      description,
      status: ReportStatus.pending(),
      reviewerId: null,
      reviewNotes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Reconstitute from database
   */
  static reconstitute(data) {
    return new Report(data);
  }

  /**
   * Start reviewing the report
   */
  startReview(reviewerId) {
    if (this.status.isClosed()) {
      throw new BusinessRuleViolation('Cannot review a closed report');
    }

    if (!reviewerId) {
      throw new ValidationError('Reviewer ID is required', 'reviewerId');
    }

    this.status = ReportStatus.reviewing();
    this.reviewerId = reviewerId;
    this.updatedAt = new Date();
  }

  /**
   * Resolve the report (action was taken)
   */
  resolve(reviewerId, notes = null) {
    if (this.status.isClosed()) {
      throw new BusinessRuleViolation('Report is already closed');
    }

    if (!reviewerId) {
      throw new ValidationError('Reviewer ID is required', 'reviewerId');
    }

    this.status = ReportStatus.resolved();
    this.reviewerId = reviewerId;
    this.reviewNotes = notes;
    this.updatedAt = new Date();
  }

  /**
   * Dismiss the report (no action needed)
   */
  dismiss(reviewerId, notes = null) {
    if (this.status.isClosed()) {
      throw new BusinessRuleViolation('Report is already closed');
    }

    if (!reviewerId) {
      throw new ValidationError('Reviewer ID is required', 'reviewerId');
    }

    this.status = ReportStatus.dismissed();
    this.reviewerId = reviewerId;
    this.reviewNotes = notes;
    this.updatedAt = new Date();
  }

  /**
   * Check if report is for a specific target
   */
  isForTarget(targetType, targetId) {
    return this.targetType === targetType && this.targetId === targetId;
  }

  /**
   * Check if report was made by a specific user
   */
  isByReporter(userId) {
    return this.reporterId === userId;
  }

  /**
   * Convert to plain object for persistence
   */
  toPlainObject() {
    return {
      id: this.id,
      reporterId: this.reporterId,
      targetType: this.targetType,
      targetId: this.targetId,
      targetOwnerId: this.targetOwnerId,
      reason: this.reason.toString(),
      description: this.description,
      status: this.status.toString(),
      reviewerId: this.reviewerId,
      reviewNotes: this.reviewNotes,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

module.exports = Report;
