class NotifyFollowersNewBlogUseCase {
  constructor({ notificationRepository, followRepository, userRepository, blogRepository }) {
    this.notificationRepository = notificationRepository;
    this.followRepository = followRepository;
    this.userRepository = userRepository;
    this.blogRepository = blogRepository;
  }

  async execute({ authorId, blogId }) {
    // Get all followers of the author
    const followers = await this.followRepository.getAllFollowers(authorId);

    if (followers.length === 0) {
      return;
    }

    // Get author and blog info for the message
    const [author, blog] = await Promise.all([
      this.userRepository.findById(authorId),
      this.blogRepository.findById(blogId),
    ]);

    const authorName = author?.username || 'Someone';
    const blogTitle = blog?.title || 'a blog';
    const message = `${authorName} published a new blog: "${blogTitle}"`;

    // Create notifications for each follower
    const notifications = followers.map((follow) => ({
      recipient: follow.follower,
      sender: authorId,
      type: 'new_blog_from_following',
      relatedBlog: blogId,
      message,
      read: false,
    }));

    await this.notificationRepository.createMany(notifications);
  }
}

module.exports = NotifyFollowersNewBlogUseCase;
