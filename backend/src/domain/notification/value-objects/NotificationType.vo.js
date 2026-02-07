const ValidationError = require('../../shared/errors/ValidationError');

/**
 * NotificationType Value Object
 *
 * Represents the type of notification.
 * Valid types: blog_like, blog_comment, blog_approved, blog_rejected, new_follower, blog_published
 */
class NotificationType {
  // Static type constants
  static BLOG_LIKE = 'blog_like';
  static BLOG_COMMENT = 'blog_comment';
  static BLOG_APPROVED = 'blog_approved';
  static BLOG_REJECTED = 'blog_rejected';
  static NEW_FOLLOWER = 'new_follower';
  static BLOG_PUBLISHED = 'blog_published';
  static BLOG_FAVORITED = 'blog_favorited';

  static VALID_TYPES = [
    NotificationType.BLOG_LIKE,
    NotificationType.BLOG_COMMENT,
    NotificationType.BLOG_APPROVED,
    NotificationType.BLOG_REJECTED,
    NotificationType.NEW_FOLLOWER,
    NotificationType.BLOG_PUBLISHED,
    NotificationType.BLOG_FAVORITED,
  ];

  constructor(value) {
    if (!NotificationType.VALID_TYPES.includes(value)) {
      throw new ValidationError(
        `Invalid notification type: ${value}. Must be one of: ${NotificationType.VALID_TYPES.join(', ')}`,
        'notificationType'
      );
    }
    this.value = value;
    Object.freeze(this);
  }

  /**
   * Factory methods
   */
  static blogLike() {
    return new NotificationType(NotificationType.BLOG_LIKE);
  }

  static blogComment() {
    return new NotificationType(NotificationType.BLOG_COMMENT);
  }

  static blogApproved() {
    return new NotificationType(NotificationType.BLOG_APPROVED);
  }

  static blogRejected() {
    return new NotificationType(NotificationType.BLOG_REJECTED);
  }

  static newFollower() {
    return new NotificationType(NotificationType.NEW_FOLLOWER);
  }

  static blogPublished() {
    return new NotificationType(NotificationType.BLOG_PUBLISHED);
  }

  static blogFavorited() {
    return new NotificationType(NotificationType.BLOG_FAVORITED);
  }

  static fromString(value) {
    return new NotificationType(value);
  }

  toString() {
    return this.value;
  }

  equals(other) {
    return other instanceof NotificationType && other.value === this.value;
  }

  /**
   * Get human-readable message template
   */
  getMessageTemplate() {
    const templates = {
      [NotificationType.BLOG_LIKE]: '{sender} liked your blog',
      [NotificationType.BLOG_COMMENT]: '{sender} commented on your blog',
      [NotificationType.BLOG_APPROVED]: 'Your blog has been approved',
      [NotificationType.BLOG_REJECTED]: 'Your blog has been rejected',
      [NotificationType.NEW_FOLLOWER]: '{sender} started following you',
      [NotificationType.BLOG_PUBLISHED]: '{sender} published a new blog',
      [NotificationType.BLOG_FAVORITED]: '{sender} favorited your blog',
    };
    return templates[this.value];
  }
}

module.exports = NotificationType;
