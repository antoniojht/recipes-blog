class ToggleCommentLikeUseCase {
  constructor({ commentRepository, engagementRepository }) {
    this.commentRepository = commentRepository;
    this.engagementRepository = engagementRepository;
  }

  async execute({ commentId, userId }) {
    const comment = await this.commentRepository.findById(commentId);

    if (!comment || comment.status !== 'active') {
      throw new Error('Comment not found');
    }

    // Check if already liked
    const existingLike = await this.engagementRepository.findCommentLike(userId, commentId);

    if (existingLike) {
      // Unlike
      await this.engagementRepository.deleteCommentLike(existingLike._id);
      await this.commentRepository.decrementLikes(commentId);
      return { liked: false };
    } else {
      // Like
      await this.engagementRepository.createCommentLike(userId, commentId);
      await this.commentRepository.incrementLikes(commentId);
      return { liked: true };
    }
  }
}

module.exports = ToggleCommentLikeUseCase;
