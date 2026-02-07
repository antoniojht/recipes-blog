class NotifyBlogRejectedUseCase {
  constructor({ notificationRepository, blogRepository }) {
    this.notificationRepository = notificationRepository;
    this.blogRepository = blogRepository;
  }

  async execute({ blogId, recipientId }) {
    const blog = await this.blogRepository.findById(blogId);
    const blogTitle = blog?.title || 'a blog';
    const message = `Your blog "${blogTitle}" was not approved`;

    await this.notificationRepository.create({
      recipient: recipientId,
      type: 'blog_rejected',
      relatedBlog: blogId,
      message,
    });
  }
}

module.exports = NotifyBlogRejectedUseCase;
