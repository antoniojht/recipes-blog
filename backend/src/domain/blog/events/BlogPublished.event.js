const DomainEvent = require('../../shared/events/DomainEvent');

/**
 * Event published when a user publishes a blog
 */
class BlogPublished extends DomainEvent {
  constructor(blogId, authorId) {
    super();
    this.blogId = blogId;
    this.authorId = authorId;
  }

  getPayload() {
    return {
      blogId: this.blogId,
      authorId: this.authorId,
    };
  }
}

module.exports = BlogPublished;
