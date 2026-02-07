const DomainEvent = require('../../shared/events/DomainEvent');

/**
 * Event published when an admin rejects a blog
 */
class BlogRejected extends DomainEvent {
  constructor(blogId, authorId, adminId, reason = null) {
    super();
    this.blogId = blogId;
    this.authorId = authorId;
    this.adminId = adminId;
    this.reason = reason;
  }

  getPayload() {
    return {
      blogId: this.blogId,
      authorId: this.authorId,
      adminId: this.adminId,
      reason: this.reason,
    };
  }
}

module.exports = BlogRejected;
