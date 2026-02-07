class NotifyBlogCommentUseCase {
  constructor({ notificationRepository, userRepository, blogRepository }) {
    this.notificationRepository = notificationRepository;
    this.userRepository = userRepository;
    this.blogRepository = blogRepository;
  }

  async execute({ senderId, blogId, recipientId, commentId }) {
    // Don't notify yourself
    if (senderId === recipientId) {
      return;
    }

    const [sender, blog] = await Promise.all([
      this.userRepository.findById(senderId),
      this.blogRepository.findById(blogId),
    ]);

    const senderName = sender?.username || 'Someone';
    const blogTitle = blog?.title || 'a blog';
    const message = `${senderName} commented on your blog "${blogTitle}"`;

    await this.notificationRepository.create({
      recipient: recipientId,
      sender: senderId,
      type: 'blog_comment',
      relatedBlog: blogId,
      relatedComment: commentId,
      message,
    });
  }
}

module.exports = NotifyBlogCommentUseCase;
