const DomainEvent = require('../../shared/events/DomainEvent');

/**
 * Event published when a user unfavorites a blog
 */
class BlogUnfavorited extends DomainEvent {
  constructor(blogId, userId) {
    super();
    this.blogId = blogId;
    this.userId = userId;
  }

  getPayload() {
    return {
      blogId: this.blogId,
      userId: this.userId,
    };
  }
}

module.exports = BlogUnfavorited;
