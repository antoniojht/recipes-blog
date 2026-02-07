/**
 * Event Handler for BlogRejected event
 *
 * When a blog is rejected, notify the blog author.
 */
class BlogRejectedEventHandler {
  constructor({ notifyBlogRejectedUseCase }) {
    this.notifyBlogRejectedUseCase = notifyBlogRejectedUseCase;
  }

  async handle(event) {
    try {
      await this.notifyBlogRejectedUseCase.execute({
        blogId: event.aggregateId,
        recipientId: event.payload.authorId,
      });
    } catch (error) {
      console.error('Error handling BlogRejected event:', error);
      // Don't throw - event handlers should not break the main flow
    }
  }
}

module.exports = BlogRejectedEventHandler;
