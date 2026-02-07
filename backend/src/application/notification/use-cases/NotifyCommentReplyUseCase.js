class NotifyCommentReplyUseCase {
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
    const message = `${senderName} replied to your comment on "${blogTitle}"`;

    await this.notificationRepository.create({
      recipient: recipientId,
      sender: senderId,
      type: 'comment_reply',
      relatedBlog: blogId,
      relatedComment: commentId,
      message,
    });
  }
}

module.exports = NotifyCommentReplyUseCase;
