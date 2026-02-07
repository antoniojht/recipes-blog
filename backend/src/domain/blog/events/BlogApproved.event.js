const DomainEvent = require('../../shared/events/DomainEvent');

/**
 * Event published when an admin approves a blog
 */
class BlogApproved extends DomainEvent {
  constructor(blogId, authorId, adminId) {
    super();
    this.blogId = blogId;
    this.authorId = authorId;
    this.adminId = adminId;
  }

  getPayload() {
    return {
      blogId: this.blogId,
      authorId: this.authorId,
      adminId: this.adminId,
    };
  }
}

module.exports = BlogApproved;
