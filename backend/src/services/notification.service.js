const { Notification } = require('../models/Notification');
const { User } = require('../models/User');
const { Blog } = require('../models/Blog');
const { Follow } = require('../models/Follow');

const getNotificationMessage = async (type, senderId, blogId) => {
  const sender = senderId ? await User.findById(senderId).select('username') : null;
  const blog = blogId ? await Blog.findById(blogId).select('title') : null;

  const senderName = sender?.username || 'Someone';
  const blogTitle = blog?.title || 'a blog';

  const messages = {
    new_follower: `${senderName} started following you`,
    blog_like: `${senderName} liked your blog "${blogTitle}"`,
    blog_comment: `${senderName} commented on your blog "${blogTitle}"`,
    comment_reply: `${senderName} replied to your comment on "${blogTitle}"`,
    blog_approved: `Your blog "${blogTitle}" has been approved and published!`,
    blog_rejected: `Your blog "${blogTitle}" was not approved`,
    new_blog_from_following: `${senderName} published a new blog: "${blogTitle}"`,
  };

  return messages[type];
};

const createNotification = async (data) => {
  try {
    // Don't notify yourself
    if (data.sender && data.recipient.toString() === data.sender.toString()) {
      return;
    }

    const message = await getNotificationMessage(
      data.type,
      data.sender?.toString(),
      data.relatedBlog?.toString()
    );

    await Notification.create({
      ...data,
      message,
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

const notifyNewFollower = async (followerId, followingId) => {
  await createNotification({
    recipient: followingId,
    sender: followerId,
    type: 'new_follower',
  });
};

const notifyBlogLike = async (userId, blogId, blogAuthorId) => {
  await createNotification({
    recipient: blogAuthorId,
    sender: userId,
    type: 'blog_like',
    relatedBlog: blogId,
  });
};

const notifyBlogComment = async (userId, blogId, blogAuthorId, commentId) => {
  await createNotification({
    recipient: blogAuthorId,
    sender: userId,
    type: 'blog_comment',
    relatedBlog: blogId,
    relatedComment: commentId,
  });
};

const notifyCommentReply = async (userId, blogId, parentCommentAuthorId, commentId) => {
  await createNotification({
    recipient: parentCommentAuthorId,
    sender: userId,
    type: 'comment_reply',
    relatedBlog: blogId,
    relatedComment: commentId,
  });
};

const notifyBlogApproved = async (blogId, authorId) => {
  await createNotification({
    recipient: authorId,
    type: 'blog_approved',
    relatedBlog: blogId,
  });
};

const notifyBlogRejected = async (blogId, authorId) => {
  await createNotification({
    recipient: authorId,
    type: 'blog_rejected',
    relatedBlog: blogId,
  });
};

const notifyFollowersNewBlog = async (authorId, blogId) => {
  // Get all followers of the author
  const followers = await Follow.find({ following: authorId }).select('follower');

  // Create notifications for each follower
  const notifications = followers.map((follow) => ({
    recipient: follow.follower,
    sender: authorId,
    type: 'new_blog_from_following',
    relatedBlog: blogId,
    message: '', // Will be set below
    read: false,
  }));

  if (notifications.length > 0) {
    const message = await getNotificationMessage(
      'new_blog_from_following',
      authorId,
      blogId
    );

    notifications.forEach((n) => (n.message = message));
    await Notification.insertMany(notifications);
  }
};

exports.createNotification = createNotification;
exports.notifyNewFollower = notifyNewFollower;
exports.notifyBlogLike = notifyBlogLike;
exports.notifyBlogComment = notifyBlogComment;
exports.notifyCommentReply = notifyCommentReply;
exports.notifyBlogApproved = notifyBlogApproved;
exports.notifyBlogRejected = notifyBlogRejected;
exports.notifyFollowersNewBlog = notifyFollowersNewBlog;
