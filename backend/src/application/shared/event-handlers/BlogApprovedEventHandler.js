/**
 * Event Handler for BlogApproved event
 *
 * When a blog is approved, notify the blog author.
 */
class BlogApprovedEventHandler {
  constructor({ notifyBlogApprovedUseCase }) {
    this.notifyBlogApprovedUseCase = notifyBlogApprovedUseCase;
  }

  async handle(event) {
    try {
      await this.notifyBlogApprovedUseCase.execute({
        blogId: event.aggregateId,
        recipientId: event.payload.authorId,
      });
    } catch (error) {
      console.error('Error handling BlogApproved event:', error);
      // Don't throw - event handlers should not break the main flow
    }
  }
}

module.exports = BlogApprovedEventHandler;
