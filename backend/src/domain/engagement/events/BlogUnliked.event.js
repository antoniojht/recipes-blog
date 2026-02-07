const DomainEvent = require('../../shared/events/DomainEvent');

/**
 * Event published when a user unlikes a blog
 */
class BlogUnliked extends DomainEvent {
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

module.exports = BlogUnliked;
