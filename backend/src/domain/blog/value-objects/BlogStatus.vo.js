const { ValidationError } = require('../../shared/errors');

/**
 * BlogStatus Value Object
 * Represents the publication status of a blog post.
 *
 * Valid transitions:
 * - draft → pending (user submits for review)
 * - pending → published (admin approves)
 * - pending → rejected (admin rejects)
 * - rejected → draft (user can re-edit)
 * - published → draft (admin unpublishes)
 */
class BlogStatus {
  static DRAFT = 'draft';
  static PENDING = 'pending';
  static PUBLISHED = 'published';
  static REJECTED = 'rejected';

  static VALID_STATUSES = [
    BlogStatus.DRAFT,
    BlogStatus.PENDING,
    BlogStatus.PUBLISHED,
    BlogStatus.REJECTED,
  ];

  constructor(value) {
    if (!BlogStatus.VALID_STATUSES.includes(value)) {
      throw new ValidationError(
        `Invalid blog status: ${value}. Must be one of: ${BlogStatus.VALID_STATUSES.join(', ')}`,
        'status'
      );
    }
    this.value = value;
  }

  static fromString(value) {
    return new BlogStatus(value);
  }

  static draft() {
    return new BlogStatus(BlogStatus.DRAFT);
  }

  static pending() {
    return new BlogStatus(BlogStatus.PENDING);
  }

  static published() {
    return new BlogStatus(BlogStatus.PUBLISHED);
  }

  static rejected() {
    return new BlogStatus(BlogStatus.REJECTED);
  }

  isDraft() {
    return this.value === BlogStatus.DRAFT;
  }

  isPending() {
    return this.value === BlogStatus.PENDING;
  }

  isPublished() {
    return this.value === BlogStatus.PUBLISHED;
  }

  isRejected() {
    return this.value === BlogStatus.REJECTED;
  }

  /**
   * Check if transition to another status is valid
   */
  canTransitionTo(newStatus) {
    const validTransitions = {
      [BlogStatus.DRAFT]: [BlogStatus.PENDING],
      [BlogStatus.PENDING]: [BlogStatus.PUBLISHED, BlogStatus.REJECTED],
      [BlogStatus.REJECTED]: [BlogStatus.DRAFT, BlogStatus.PENDING],
      [BlogStatus.PUBLISHED]: [BlogStatus.DRAFT], // Admin can unpublish
    };

    return validTransitions[this.value]?.includes(newStatus.value) || false;
  }

  toString() {
    return this.value;
  }

  equals(other) {
    return other instanceof BlogStatus && this.value === other.value;
  }
}

module.exports = BlogStatus;
