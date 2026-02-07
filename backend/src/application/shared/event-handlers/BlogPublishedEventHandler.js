/**
 * Event Handler for BlogPublished event
 *
 * When a blog is published (either approved or directly published),
 * notify all followers of the author.
 */
class BlogPublishedEventHandler {
  constructor({ notifyFollowersNewBlogUseCase }) {
    this.notifyFollowersNewBlogUseCase = notifyFollowersNewBlogUseCase;
  }

  async handle(event) {
    try {
      await this.notifyFollowersNewBlogUseCase.execute({
        authorId: event.payload.authorId,
        blogId: event.aggregateId,
      });
    } catch (error) {
      console.error('Error handling BlogPublished event:', error);
      // Don't throw - event handlers should not break the main flow
    }
  }
}

module.exports = BlogPublishedEventHandler;
