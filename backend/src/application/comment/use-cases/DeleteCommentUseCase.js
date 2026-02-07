class DeleteCommentUseCase {
  constructor({ commentRepository, blogRepository }) {
    this.commentRepository = commentRepository;
    this.blogRepository = blogRepository;
  }

  async execute({ commentId, userId, userRole }) {
    const comment = await this.commentRepository.findById(commentId);

    if (!comment) {
      throw new Error('Comment not found');
    }

    // Check ownership or admin
    if (comment.author.toString() !== userId && userRole !== 'admin') {
      throw new Error('Not authorized to delete this comment');
    }

    // Soft delete
    await this.commentRepository.deleteComment(commentId);

    // Decrement blog comment count
    await this.blogRepository.decrementCommentCount(comment.blog);
  }
}

module.exports = DeleteCommentUseCase;
