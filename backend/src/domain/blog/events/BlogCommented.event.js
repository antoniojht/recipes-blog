const DomainEvent = require('../../shared/events/DomainEvent');

/**
 * Event published when a blog receives a new comment
 */
class BlogCommented extends DomainEvent {
  constructor(blogId, commentId, userId, authorId) {
    super();
    this.blogId = blogId;
    this.commentId = commentId;
    this.userId = userId;
    this.authorId = authorId;
  }

  getPayload() {
    return {
      blogId: this.blogId,
      commentId: this.commentId,
      userId: this.userId,
      authorId: this.authorId,
    };
  }
}

module.exports = BlogCommented;
