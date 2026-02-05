const { Comment } = require('../models/Comment');
const { Blog } = require('../models/Blog');
const { Like } = require('../models/Like');
const {
  notifyBlogComment,
  notifyCommentReply,
} = require('../services/notification.service');

exports.getComments = async (req, res) => {
  try {
    const { blogId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    // Get top-level comments
    const [comments, total] = await Promise.all([
      Comment.find({ blog: blogId, parent: null, status: 'active' })
        .populate('author', 'username profile.displayName profile.avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments({ blog: blogId, parent: null, status: 'active' }),
    ]);

    // Get replies for each comment
    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => {
        const replies = await Comment.find({
          parent: comment._id,
          status: 'active',
        })
          .populate('author', 'username profile.displayName profile.avatar')
          .sort({ createdAt: 1 })
          .limit(5);

        const totalReplies = await Comment.countDocuments({
          parent: comment._id,
          status: 'active',
        });

        // Check if current user has liked this comment
        let hasLiked = false;
        if (req.userId) {
          const like = await Like.findOne({
            user: req.userId,
            comment: comment._id,
          });
          hasLiked = !!like;
        }

        return {
          ...comment.toObject(),
          hasLiked,
          replies,
          totalReplies,
        };
      })
    );

    res.json({
      comments: commentsWithReplies,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ message: 'Error fetching comments' });
  }
};

exports.getReplies = async (req, res) => {
  try {
    const { commentId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    const [replies, total] = await Promise.all([
      Comment.find({ parent: commentId, status: 'active' })
        .populate('author', 'username profile.displayName profile.avatar')
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments({ parent: commentId, status: 'active' }),
    ]);

    res.json({
      replies,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get replies error:', error);
    res.status(500).json({ message: 'Error fetching replies' });
  }
};

exports.createComment = async (req, res) => {
  try {
    const { blogId } = req.params;
    const { content } = req.body;

    // Validate comment length
    if (content.length > 1000) {
      res.status(400).json({ message: 'Comment cannot exceed 1000 characters' });
      return;
    }

    const blog = await Blog.findById(blogId);

    if (!blog || blog.status !== 'published') {
      res.status(404).json({ message: 'Blog not found' });
      return;
    }

    // Check for duplicate consecutive comments (within 1 minute)
    const recentComment = await Comment.findOne({
      blog: blogId,
      author: req.userId,
      content: content.trim(),
      createdAt: { $gte: new Date(Date.now() - 60000) }, // Last minute
    });

    if (recentComment) {
      res.status(400).json({ message: 'Duplicate comment detected. Please wait before posting the same comment again.' });
      return;
    }

    const comment = await Comment.create({
      blog: blogId,
      author: req.userId,
      content,
    });

    // Update blog comment count
    await Blog.findByIdAndUpdate(blogId, { $inc: { 'stats.comments': 1 } });

    // Populate author for response
    await comment.populate('author', 'username profile.displayName profile.avatar');

    // Notify blog author
    await notifyBlogComment(
      req.userId,
      blogId,
      blog.author.toString(),
      comment._id.toString()
    );

    res.status(201).json({
      message: 'Comment added',
      comment,
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ message: 'Error creating comment' });
  }
};

exports.replyToComment = async (req, res) => {
  try {
    const { blogId, commentId } = req.params;
    const { content } = req.body;

    // Validate comment length
    if (content.length > 1000) {
      res.status(400).json({ message: 'Reply cannot exceed 1000 characters' });
      return;
    }

    const [blog, parentComment] = await Promise.all([
      Blog.findById(blogId),
      Comment.findById(commentId),
    ]);

    if (!blog || blog.status !== 'published') {
      res.status(404).json({ message: 'Blog not found' });
      return;
    }

    if (!parentComment || parentComment.blog.toString() !== blogId) {
      res.status(404).json({ message: 'Comment not found' });
      return;
    }

    // Check for duplicate consecutive replies (within 1 minute)
    const recentReply = await Comment.findOne({
      parent: commentId,
      author: req.userId,
      content: content.trim(),
      createdAt: { $gte: new Date(Date.now() - 60000) },
    });

    if (recentReply) {
      res.status(400).json({ message: 'Duplicate reply detected. Please wait before posting the same reply again.' });
      return;
    }

    const reply = await Comment.create({
      blog: blogId,
      author: req.userId,
      parent: commentId,
      content,
    });

    // Update blog comment count
    await Blog.findByIdAndUpdate(blogId, { $inc: { 'stats.comments': 1 } });

    // Populate author for response
    await reply.populate('author', 'username profile.displayName profile.avatar');

    // Notify parent comment author
    await notifyCommentReply(
      req.userId,
      blogId,
      parentComment.author.toString(),
      reply._id.toString()
    );

    res.status(201).json({
      message: 'Reply added',
      comment: reply,
    });
  } catch (error) {
    console.error('Reply to comment error:', error);
    res.status(500).json({ message: 'Error creating reply' });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      res.status(404).json({ message: 'Comment not found' });
      return;
    }

    // Check ownership or admin
    if (
      comment.author.toString() !== req.userId &&
      req.user?.role !== 'admin'
    ) {
      res.status(403).json({ message: 'Not authorized to delete this comment' });
      return;
    }

    // Soft delete
    comment.status = 'deleted';
    await comment.save();

    // Update blog comment count
    await Blog.findByIdAndUpdate(comment.blog, {
      $inc: { 'stats.comments': -1 },
    });

    res.json({ message: 'Comment deleted' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ message: 'Error deleting comment' });
  }
};

exports.likeComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);

    if (!comment || comment.status !== 'active') {
      res.status(404).json({ message: 'Comment not found' });
      return;
    }

    // Check if already liked
    const existingLike = await Like.findOne({
      user: req.userId,
      comment: commentId,
    });

    if (existingLike) {
      // Unlike
      await existingLike.deleteOne();
      await Comment.findByIdAndUpdate(commentId, { $inc: { likes: -1 } });
      res.json({ message: 'Comment unliked', liked: false });
    } else {
      // Like
      await Like.create({ user: req.userId, comment: commentId });
      await Comment.findByIdAndUpdate(commentId, { $inc: { likes: 1 } });
      res.json({ message: 'Comment liked', liked: true });
    }
  } catch (error) {
    console.error('Like comment error:', error);
    res.status(500).json({ message: 'Error liking comment' });
  }
};
