class GetCommentsUseCase {
  constructor({ commentRepository, engagementRepository }) {
    this.commentRepository = commentRepository;
    this.engagementRepository = engagementRepository;
  }

  async execute({ blogId, page = 1, limit = 20, userId = null }) {
    limit = Math.min(limit, 100);

    const { comments, total } = await this.commentRepository.findCommentsByBlog(
      blogId,
      { page, limit }
    );

    // Get replies and likes for each comment
    const commentsWithDetails = await Promise.all(
      comments.map(async (comment) => {
        const [replies, totalReplies, hasLiked] = await Promise.all([
          this.commentRepository.findRepliesByParent(comment._id, { limit: 5 }),
          this.commentRepository.countRepliesByParent(comment._id),
          userId ? this.engagementRepository.hasUserLikedComment(userId, comment._id) : false,
        ]);

        return {
          ...comment.toObject(),
          hasLiked,
          replies,
          totalReplies,
        };
      })
    );

    return {
      comments: commentsWithDetails,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}

module.exports = GetCommentsUseCase;
