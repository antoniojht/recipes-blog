const { Comment } = require('../../../models/Comment');
const { Like } = require('../../../models/Like');

class MongoCommentRepository {
  async findById(commentId) {
    return Comment.findById(commentId);
  }

  async findCommentsByBlog(blogId, { page = 1, limit = 20 }) {
    const skip = (page - 1) * limit;

    const [comments, total] = await Promise.all([
      Comment.find({ blog: blogId, parent: null, status: 'active' })
        .populate('author', 'username profile.displayName profile.avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments({ blog: blogId, parent: null, status: 'active' }),
    ]);

    return { comments, total };
  }

  async findRepliesByParent(parentId, { page = 1, limit = 10 }) {
    const skip = (page - 1) * limit;

    const [replies, total] = await Promise.all([
      Comment.find({ parent: parentId, status: 'active' })
        .populate('author', 'username profile.displayName profile.avatar')
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments({ parent: parentId, status: 'active' }),
    ]);

    return { replies, total };
  }

  async countRepliesByParent(parentId) {
    return Comment.countDocuments({ parent: parentId, status: 'active' });
  }

  async createComment(commentData) {
    const comment = await Comment.create(commentData);
    await comment.populate('author', 'username profile.displayName profile.avatar');
    return comment;
  }

  async deleteComment(commentId) {
    return Comment.findByIdAndUpdate(commentId, { status: 'deleted' });
  }

  async incrementLikes(commentId) {
    return Comment.findByIdAndUpdate(commentId, { $inc: { likes: 1 } });
  }

  async decrementLikes(commentId) {
    return Comment.findByIdAndUpdate(commentId, { $inc: { likes: -1 } });
  }

  async hasDuplicateComment(blogId, authorId, content, timeWindow) {
    const recentComment = await Comment.findOne({
      blog: blogId,
      author: authorId,
      content,
      createdAt: { $gte: new Date(Date.now() - timeWindow) },
    });
    return !!recentComment;
  }

  async hasDuplicateReply(parentId, authorId, content, timeWindow) {
    const recentReply = await Comment.findOne({
      parent: parentId,
      author: authorId,
      content,
      createdAt: { $gte: new Date(Date.now() - timeWindow) },
    });
    return !!recentReply;
  }
}

module.exports = MongoCommentRepository;
