/**
 * Blog Controller (Hexagonal Architecture)
 *
 * Thin HTTP adapter that delegates to use cases.
 * Responsibilities:
 * - Parse HTTP requests
 * - Resolve use cases from DI container
 * - Execute use cases
 * - Format HTTP responses
 * - Handle errors (delegated to error handler middleware)
 *
 * NO business logic here - all in use cases and domain.
 */

/**
 * Get list of blogs (paginated, with filters)
 * GET /api/blogs
 */
exports.getBlogs = async (req, res, next) => {
  try {
    const getBlogsListUseCase = req.container.resolve('getBlogsListUseCase');

    const result = await getBlogsListUseCase.execute({
      status: req.query.status || 'published',
      authorId: req.query.author,
      category: req.query.category,
      search: req.query.search,
      tags: req.query.tag ? [req.query.tag] : undefined,
      page: req.query.page,
      limit: req.query.limit,
      sort: req.query.sort === 'recent' ? 'createdAt' : req.query.sort,
      order: req.query.order || 'desc',
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get single blog by slug
 * GET /api/blogs/:slug
 */
exports.getBlogBySlug = async (req, res, next) => {
  try {
    const getBlogBySlugUseCase = req.container.resolve('getBlogBySlugUseCase');

    const blog = await getBlogBySlugUseCase.execute({
      slug: req.params.slug,
      userId: req.userId || null,
      userRole: req.user?.role || null,
    });

    res.json({ blog });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new blog (draft status)
 * POST /api/blogs
 */
exports.createBlog = async (req, res, next) => {
  try {
    const createBlogUseCase = req.container.resolve('createBlogUseCase');

    const blog = await createBlogUseCase.execute({
      userId: req.userId,
      title: req.body.title,
      content: req.body.content,
      excerpt: req.body.excerpt,
      featuredImage: req.body.featuredImage,
      category: req.body.category,
      tags: req.body.tags,
      recipe: req.body.recipe,
    });

    res.status(201).json({
      message: 'Blog created',
      blog,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update existing blog
 * PUT /api/blogs/:id
 */
exports.updateBlog = async (req, res, next) => {
  try {
    const updateBlogUseCase = req.container.resolve('updateBlogUseCase');

    const blog = await updateBlogUseCase.execute({
      blogId: req.params.id,
      userId: req.userId,
      userRole: req.user?.role || 'user',
      data: {
        title: req.body.title,
        content: req.body.content,
        excerpt: req.body.excerpt,
        featuredImage: req.body.featuredImage,
        category: req.body.category,
        tags: req.body.tags,
        recipe: req.body.recipe,
      },
    });

    res.json({
      message: 'Blog updated',
      blog,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete blog
 * DELETE /api/blogs/:id
 */
exports.deleteBlog = async (req, res, next) => {
  try {
    const deleteBlogUseCase = req.container.resolve('deleteBlogUseCase');

    await deleteBlogUseCase.execute({
      blogId: req.params.id,
      userId: req.userId,
      userRole: req.user?.role || 'user',
    });

    res.json({ message: 'Blog deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * Like/unlike blog
 * POST /api/blogs/:id/like
 *
 * NOTE: This endpoint will be fully migrated in Phase 4 (Engagement Context)
 * For now, keeping legacy implementation
 */
exports.likeBlog = async (req, res, next) => {
  try {
    // TODO: Migrate to LikeBlogUseCase in Phase 4
    const blogService = require('../../../services/blog.service');
    const result = await blogService.toggleLike(req.params.id, req.userId);

    res.json({
      message: result.liked ? 'Blog liked' : 'Blog unliked',
      liked: result.liked,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Favorite/unfavorite blog
 * POST /api/blogs/:id/favorite
 *
 * NOTE: Keeping legacy implementation for now
 * Will be migrated in Phase 4 (Engagement Context)
 */
exports.favoriteBlog = async (req, res, next) => {
  try {
    const blogService = require('../../../services/blog.service');
    const result = await blogService.toggleFavorite(req.params.id, req.userId);

    res.json({
      message: result.favorited ? 'Blog added to favorites' : 'Blog removed from favorites',
      favorited: result.favorited,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's own blogs
 * GET /api/blogs/my
 *
 * NOTE: Using new architecture
 */
exports.getMyBlogs = async (req, res, next) => {
  try {
    const getBlogsListUseCase = req.container.resolve('getBlogsListUseCase');

    const result = await getBlogsListUseCase.execute({
      authorId: req.userId,
      page: req.query.page,
      limit: req.query.limit,
      sort: 'createdAt',
      order: 'desc',
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's favorite blogs
 * GET /api/blogs/favorites
 *
 * NOTE: Keeping legacy implementation for now
 * Will be migrated in Phase 4 (Engagement Context)
 */
exports.getFavorites = async (req, res, next) => {
  try {
    const blogService = require('../../../services/blog.service');
    const result = await blogService.getFavorites(
      req.userId,
      parseInt(req.query.page) || 1,
      parseInt(req.query.limit) || 10
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get blogs from followed users
 * GET /api/blogs/feed
 *
 * NOTE: Keeping legacy implementation for now
 * Will be migrated with Follow context in Phase 3
 */
exports.getFeed = async (req, res, next) => {
  try {
    const blogService = require('../../../services/blog.service');
    const result = await blogService.getFeed(
      req.userId,
      parseInt(req.query.page) || 1,
      parseInt(req.query.limit) || 10
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
};
