class CreateCommentUseCase {
  constructor({ commentRepository, blogRepository }) {
    this.commentRepository = commentRepository;
    this.blogRepository = blogRepository;
  }

  async execute({ blogId, authorId, content }) {
    // Validate content length
    if (content.length > 1000) {
      throw new Error('Comment cannot exceed 1000 characters');
    }

    // Verify blog exists and is published
    const blog = await this.blogRepository.findById(blogId);
    if (!blog || blog.status !== 'published') {
      throw new Error('Blog not found');
    }

    // Check for duplicate consecutive comments (within 1 minute)
    const isDuplicate = await this.commentRepository.hasDuplicateComment(
      blogId,
      authorId,
      content.trim(),
      60000 // 1 minute
    );

    if (isDuplicate) {
      throw new Error('Duplicate comment detected. Please wait before posting the same comment again.');
    }

    // Create comment
    const comment = await this.commentRepository.createComment({
      blog: blogId,
      author: authorId,
      content,
    });

    // Increment blog comment count
    await this.blogRepository.incrementCommentCount(blogId);

    return {
      comment,
      blogAuthorId: blog.author.toString(),
    };
  }
}

module.exports = CreateCommentUseCase;
