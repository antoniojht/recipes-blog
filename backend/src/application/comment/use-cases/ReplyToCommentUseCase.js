class ReplyToCommentUseCase {
  constructor({ commentRepository, blogRepository }) {
    this.commentRepository = commentRepository;
    this.blogRepository = blogRepository;
  }

  async execute({ blogId, commentId, authorId, content }) {
    // Validate content length
    if (content.length > 1000) {
      throw new Error('Reply cannot exceed 1000 characters');
    }

    // Verify blog exists and is published
    const blog = await this.blogRepository.findById(blogId);
    if (!blog || blog.status !== 'published') {
      throw new Error('Blog not found');
    }

    // Verify parent comment exists
    const parentComment = await this.commentRepository.findById(commentId);
    if (!parentComment || parentComment.blog.toString() !== blogId) {
      throw new Error('Comment not found');
    }

    // Check for duplicate consecutive replies (within 1 minute)
    const isDuplicate = await this.commentRepository.hasDuplicateReply(
      commentId,
      authorId,
      content.trim(),
      60000
    );

    if (isDuplicate) {
      throw new Error('Duplicate reply detected. Please wait before posting the same reply again.');
    }

    // Create reply
    const reply = await this.commentRepository.createComment({
      blog: blogId,
      author: authorId,
      parent: commentId,
      content,
    });

    // Increment blog comment count
    await this.blogRepository.incrementCommentCount(blogId);

    return {
      reply,
      parentCommentAuthorId: parentComment.author.toString(),
    };
  }
}

module.exports = ReplyToCommentUseCase;
