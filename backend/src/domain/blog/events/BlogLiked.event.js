const DomainEvent = require('../../shared/events/DomainEvent');

/**
 * Event published when a blog is liked by a user
 */
class BlogLiked extends DomainEvent {
  constructor(blogId, userId, authorId) {
    super();
    this.blogId = blogId;
    this.userId = userId;
    this.authorId = authorId;
  }

  getPayload() {
    return {
      blogId: this.blogId,
      userId: this.userId,
      authorId: this.authorId,
    };
  }
}

module.exports = BlogLiked;
