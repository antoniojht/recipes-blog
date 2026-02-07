class GetRepliesUseCase {
  constructor({ commentRepository }) {
    this.commentRepository = commentRepository;
  }

  async execute({ commentId, page = 1, limit = 10 }) {
    limit = Math.min(limit, 100);

    const { replies, total } = await this.commentRepository.findRepliesByParent(
      commentId,
      { page, limit }
    );

    return {
      replies,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}

module.exports = GetRepliesUseCase;
