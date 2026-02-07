// Comment controller now uses DDD use cases instead of direct model access
// All operations delegated to CommentContext and NotificationContext use cases


exports.getComments = async (req, res) => {
  try {
    const { blogId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);

    const result = await req.container.getCommentsUseCase.execute({
      blogId,
      page,
      limit,
      userId: req.userId || null,
    });

    res.json(result);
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

    const result = await req.container.getRepliesUseCase.execute({
      commentId,
      page,
      limit,
    });

    res.json(result);
  } catch (error) {
    console.error('Get replies error:', error);
    res.status(500).json({ message: 'Error fetching replies' });
  }
};

exports.createComment = async (req, res) => {
  try {
    const { blogId } = req.params;
    const { content } = req.body;

    const result = await req.container.createCommentUseCase.execute({
      blogId,
      authorId: req.userId,
      content,
    });

    // Notify blog author
    await req.container.notifyBlogCommentUseCase.execute({
      senderId: req.userId,
      blogId,
      recipientId: result.blogAuthorId,
      commentId: result.comment._id.toString(),
    });

    res.status(201).json({
      message: 'Comment added',
      comment: result.comment,
    });
  } catch (error) {
    console.error('Create comment error:', error);
    const statusCode = error.message.includes('not found') ? 404 : 
                       error.message.includes('cannot exceed') || error.message.includes('Duplicate') ? 400 : 500;
    res.status(statusCode).json({ message: error.message || 'Error creating comment' });
  }
};

exports.replyToComment = async (req, res) => {
  try {
    const { blogId, commentId } = req.params;
    const { content } = req.body;

    const result = await req.container.replyToCommentUseCase.execute({
      blogId,
      commentId,
      authorId: req.userId,
      content,
    });

    // Notify parent comment author
    await req.container.notifyCommentReplyUseCase.execute({
      senderId: req.userId,
      blogId,
      recipientId: result.parentCommentAuthorId,
      commentId: result.reply._id.toString(),
    });

    res.status(201).json({
      message: 'Reply added',
      comment: result.reply,
    });
  } catch (error) {
    console.error('Reply to comment error:', error);
    const statusCode = error.message.includes('not found') ? 404 : 
                       error.message.includes('cannot exceed') || error.message.includes('Duplicate') ? 400 : 500;
    res.status(statusCode).json({ message: error.message || 'Error creating reply' });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    await req.container.deleteCommentUseCase.execute({
      commentId,
      userId: req.userId,
      userRole: req.user?.role,
    });

    res.json({ message: 'Comment deleted' });
  } catch (error) {
    console.error('Delete comment error:', error);
    const statusCode = error.message.includes('not found') ? 404 : 
                       error.message.includes('Not authorized') ? 403 : 500;
    res.status(statusCode).json({ message: error.message || 'Error deleting comment' });
  }
};

exports.likeComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const result = await req.container.toggleCommentLikeUseCase.execute({
      commentId,
      userId: req.userId,
    });

    const message = result.liked ? 'Comment liked' : 'Comment unliked';
    res.json({ message, liked: result.liked });
  } catch (error) {
    console.error('Like comment error:', error);
    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({ message: error.message || 'Error liking comment' });
  }
};
