/**
 * Tests de blog.service.js
 * Cobertura: 100% (Core function)
 */

const BlogService = require('../../../src/services/blog.service');
const blogRepository = require('../../../src/repositories/blog.repository');
const userRepository = require('../../../src/repositories/user.repository');
const { Category } = require('../../../src/models/Category');
const { Like } = require('../../../src/models/Like');
const { Favorite } = require('../../../src/models/Favorite');
const { deleteImage } = require('../../../src/config/cloudinary');
const { connectDB, closeDB, clearDB } = require('../../mocks/mockDatabase');

// Mock de dependencias
jest.mock('../../../src/repositories/blog.repository');
jest.mock('../../../src/repositories/user.repository');
jest.mock('../../../src/models/Category');
jest.mock('../../../src/models/Like');
jest.mock('../../../src/models/Favorite');
jest.mock('../../../src/config/cloudinary');
jest.mock('../../../src/services/notification.service');

describe('BlogService', () => {
  let blogService;

  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await closeDB();
  });

  beforeEach(() => {
    blogService = require("../../../src/services/blog.service");
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await clearDB();
  });

  // ==================== GET BLOGS ====================
  describe('getBlogs', () => {
    // === Caso de éxito ===
    it('should get paginated blogs successfully', async () => {
      // Arrange
      const mockBlogs = [
        { _id: '1', title: 'Blog 1', slug: 'blog-1' },
        { _id: '2', title: 'Blog 2', slug: 'blog-2' }
      ];
      blogRepository.findAndCount.mockResolvedValue({
        items: mockBlogs,
        total: 20
      });

      // Act
      const result = await blogService.getBlogs({}, 1, 10, 'recent');

      // Assert
      expect(blogRepository.findAndCount).toHaveBeenCalledWith(
        { status: 'published' },
        expect.objectContaining({
          skip: 0,
          limit: 10,
          sort: { publishedAt: -1 }
        })
      );
      expect(result).toEqual({
        blogs: mockBlogs,
        pagination: {
          page: 1,
          limit: 10,
          total: 20,
          pages: 2
        }
      });
    });

    it('should filter blogs by category', async () => {
      // Arrange
      const mockCategory = { _id: 'cat123', slug: 'desserts' };
      Category.findOne.mockResolvedValue(mockCategory);
      blogRepository.findAndCount.mockResolvedValue({
        items: [],
        total: 0
      });

      // Act
      await blogService.getBlogs({ category: 'desserts' }, 1, 10, 'recent');

      // Assert
      expect(Category.findOne).toHaveBeenCalledWith({ slug: 'desserts' });
      expect(blogRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'published',
          category: mockCategory._id
        }),
        expect.any(Object)
      );
    });

    it('should sort by popularity', async () => {
      // Arrange
      blogRepository.findAndCount.mockResolvedValue({
        items: [],
        total: 0
      });

      // Act
      await blogService.getBlogs({}, 1, 10, 'popular');

      // Assert
      expect(blogRepository.findAndCount).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({
          sort: { 'stats.views': -1 }
        })
      );
    });

    it('should sort by likes', async () => {
      // Arrange
      blogRepository.findAndCount.mockResolvedValue({
        items: [],
        total: 0
      });

      // Act
      await blogService.getBlogs({}, 1, 10, 'likes');

      // Assert
      expect(blogRepository.findAndCount).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({
          sort: { 'stats.likes': -1 }
        })
      );
    });

    // === Edge cases ===
    it('should handle empty results', async () => {
      // Arrange
      blogRepository.findAndCount.mockResolvedValue({
        items: [],
        total: 0
      });

      // Act
      const result = await blogService.getBlogs({}, 1, 10);

      // Assert
      expect(result.blogs).toEqual([]);
      expect(result.pagination.total).toBe(0);
      expect(result.pagination.pages).toBe(0);
    });

    it('should handle page beyond total pages', async () => {
      // Arrange
      blogRepository.findAndCount.mockResolvedValue({
        items: [],
        total: 5
      });

      // Act
      const result = await blogService.getBlogs({}, 10, 10);

      // Assert
      expect(result.blogs).toEqual([]);
      expect(blogRepository.findAndCount).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({
          skip: 90
        })
      );
    });

    it('should handle category not found', async () => {
      // Arrange
      Category.findOne.mockResolvedValue(null);
      blogRepository.findAndCount.mockResolvedValue({
        items: [],
        total: 0
      });

      // Act
      await blogService.getBlogs({ category: 'nonexistent' }, 1, 10);

      // Assert
      expect(blogRepository.findAndCount).toHaveBeenCalledWith(
        { status: 'published' },
        expect.any(Object)
      );
    });
  });

  // ==================== GET BLOG BY SLUG ====================
  describe('getBlogBySlug', () => {
    const validSlug = 'test-blog';

    // === Caso de éxito ===
    it('should get blog by slug successfully', async () => {
      // Arrange
      const mockBlog = {
        _id: 'blog123',
        slug: validSlug,
        title: 'Test Blog',
        status: 'published',
        author: { _id: 'author123' },
        toObject: jest.fn().mockReturnValue({ _id: 'blog123', slug: validSlug })
      };
      blogRepository.findBySlug.mockResolvedValue(mockBlog);
      blogRepository.incrementStats.mockResolvedValue(true);
      Like.findOne.mockResolvedValue(null);
      Favorite.findOne.mockResolvedValue(null);

      // Act
      const result = await blogService.getBlogBySlug(validSlug, 'user123');

      // Assert
      expect(blogRepository.findBySlug).toHaveBeenCalledWith(validSlug);
      expect(blogRepository.incrementStats).toHaveBeenCalledWith(mockBlog._id, { 'stats.views': 1 });
      expect(result.hasLiked).toBe(false);
      expect(result.hasFavorited).toBe(false);
    });

    it('should return hasLiked true if user liked blog', async () => {
      // Arrange
      const mockBlog = {
        _id: 'blog123',
        slug: validSlug,
        status: 'published',
        author: { _id: 'author123' },
        toObject: jest.fn().mockReturnValue({ _id: 'blog123' })
      };
      blogRepository.findBySlug.mockResolvedValue(mockBlog);
      blogRepository.incrementStats.mockResolvedValue(true);
      Like.findOne.mockResolvedValue({ _id: 'like123' });
      Favorite.findOne.mockResolvedValue(null);

      // Act
      const result = await blogService.getBlogBySlug(validSlug, 'user123');

      // Assert
      expect(result.hasLiked).toBe(true);
      expect(result.hasFavorited).toBe(false);
    });

    it('should allow author to view unpublished blog', async () => {
      // Arrange
      const authorId = 'author123';
      const mockBlog = {
        _id: 'blog123',
        slug: validSlug,
        status: 'draft',
        author: { _id: authorId },
        toObject: jest.fn().mockReturnValue({ _id: 'blog123' })
      };
      blogRepository.findBySlug.mockResolvedValue(mockBlog);
      blogRepository.incrementStats.mockResolvedValue(true);

      // Act
      const result = await blogService.getBlogBySlug(validSlug, authorId);

      // Assert
      expect(result).toBeDefined();
    });

    // === Casos de error ===
    it('should throw error if blog not found', async () => {
      // Arrange
      blogRepository.findBySlug.mockResolvedValue(null);

      // Act & Assert
      await expect(
        blogService.getBlogBySlug('nonexistent')
      ).rejects.toEqual({
        statusCode: 404,
        message: 'Blog not found'
      });
    });

    it('should throw error if non-author tries to view unpublished blog', async () => {
      // Arrange
      const mockBlog = {
        _id: 'blog123',
        slug: validSlug,
        status: 'draft',
        author: { _id: 'author123' }
      };
      blogRepository.findBySlug.mockResolvedValue(mockBlog);

      // Act & Assert
      await expect(
        blogService.getBlogBySlug(validSlug, 'otheruser123')
      ).rejects.toEqual({
        statusCode: 404,
        message: 'Blog not found'
      });
    });

    // === Edge cases ===
    it('should work without userId', async () => {
      // Arrange
      const mockBlog = {
        _id: 'blog123',
        slug: validSlug,
        status: 'published',
        author: { _id: 'author123' },
        toObject: jest.fn().mockReturnValue({ _id: 'blog123' })
      };
      blogRepository.findBySlug.mockResolvedValue(mockBlog);
      blogRepository.incrementStats.mockResolvedValue(true);

      // Act
      const result = await blogService.getBlogBySlug(validSlug);

      // Assert
      expect(result.hasLiked).toBe(false);
      expect(result.hasFavorited).toBe(false);
      expect(Like.findOne).not.toHaveBeenCalled();
    });

    it('should handle null slug', async () => {
      // Arrange
      blogRepository.findBySlug.mockResolvedValue(null);

      // Act & Assert
      await expect(
        blogService.getBlogBySlug(null)
      ).rejects.toEqual({
        statusCode: 404,
        message: 'Blog not found'
      });
    });
  });

  // ==================== CREATE BLOG ====================
  describe('createBlog', () => {
    const validBlogData = {
      title: 'Test Blog',
      content: '<p>Test content</p>',
      excerpt: 'Test excerpt',
      featuredImage: 'https://example.com/image.jpg',
      recipe: {
        ingredients: ['Ingredient 1', 'Ingredient 2'],
        instructions: ['Step 1', 'Step 2']
      },
      category: 'cat123',
      tags: ['test', 'recipe'],
      status: 'draft'
    };

    // === Caso de éxito ===
    it('should create blog successfully', async () => {
      // Arrange
      const userId = 'user123';
      const mockCategory = { _id: 'cat123', name: 'Desserts' };
      const mockBlog = {
        _id: 'blog123',
        ...validBlogData,
        author: userId
      };

      Category.findById.mockResolvedValue(mockCategory);
      blogRepository.create.mockResolvedValue(mockBlog);
      userRepository.incrementStats.mockResolvedValue(true);

      // Act
      const result = await blogService.createBlog(userId, validBlogData);

      // Assert
      expect(Category.findById).toHaveBeenCalledWith(validBlogData.category);
      expect(blogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          author: userId,
          title: validBlogData.title,
          status: 'draft'
        })
      );
      expect(userRepository.incrementStats).toHaveBeenCalledWith(userId, { 'stats.blogsCount': 1 });
      expect(result).toEqual(mockBlog);
    });

    it('should sanitize HTML content', async () => {
      // Arrange
      const userId = 'user123';
      const maliciousData = {
        ...validBlogData,
        content: '<p>Safe content</p><script>alert("XSS")</script>',
        excerpt: '<iframe src="evil.com"></iframe>Safe excerpt'
      };
      const mockCategory = { _id: 'cat123' };
      const mockBlog = { _id: 'blog123' };

      Category.findById.mockResolvedValue(mockCategory);
      blogRepository.create.mockResolvedValue(mockBlog);
      userRepository.incrementStats.mockResolvedValue(true);

      // Act
      await blogService.createBlog(userId, maliciousData);

      // Assert
      expect(blogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.not.stringContaining('<script>'),
          excerpt: expect.not.stringContaining('<iframe>')
        })
      );
    });

    // === Casos de error ===
    it('should throw error if recipe ingredients empty', async () => {
      // Arrange
      const userId = 'user123';
      const invalidData = {
        ...validBlogData,
        recipe: {
          ingredients: [],
          instructions: ['Step 1']
        }
      };

      // Act & Assert
      await expect(
        blogService.createBlog(userId, invalidData)
      ).rejects.toEqual({
        statusCode: 400,
        message: 'Recipe must have at least one ingredient'
      });
    });

    it('should throw error if recipe instructions empty', async () => {
      // Arrange
      const userId = 'user123';
      const invalidData = {
        ...validBlogData,
        recipe: {
          ingredients: ['Ingredient 1'],
          instructions: []
        }
      };

      // Act & Assert
      await expect(
        blogService.createBlog(userId, invalidData)
      ).rejects.toEqual({
        statusCode: 400,
        message: 'Recipe must have at least one instruction step'
      });
    });

    it('should throw error if category invalid', async () => {
      // Arrange
      const userId = 'user123';
      Category.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        blogService.createBlog(userId, validBlogData)
      ).rejects.toEqual({
        statusCode: 400,
        message: 'Invalid category'
      });
    });

    // === Edge cases ===
    it('should work without recipe', async () => {
      // Arrange
      const userId = 'user123';
      const dataWithoutRecipe = {
        title: 'Test Blog',
        content: '<p>Content</p>',
        excerpt: 'Excerpt',
        status: 'draft'
      };
      const mockBlog = { _id: 'blog123' };

      blogRepository.create.mockResolvedValue(mockBlog);
      userRepository.incrementStats.mockResolvedValue(true);

      // Act
      const result = await blogService.createBlog(userId, dataWithoutRecipe);

      // Assert
      expect(result).toEqual(mockBlog);
    });

    it('should work without category', async () => {
      // Arrange
      const userId = 'user123';
      const dataWithoutCategory = {
        ...validBlogData,
        category: undefined
      };
      const mockBlog = { _id: 'blog123' };

      blogRepository.create.mockResolvedValue(mockBlog);
      userRepository.incrementStats.mockResolvedValue(true);

      // Act
      const result = await blogService.createBlog(userId, dataWithoutCategory);

      // Assert
      expect(Category.findById).not.toHaveBeenCalled();
      expect(result).toEqual(mockBlog);
    });

    it('should handle null content', async () => {
      // Arrange
      const userId = 'user123';
      const dataWithNullContent = {
        ...validBlogData,
        content: null,
        excerpt: null
      };
      const mockBlog = { _id: 'blog123' };
      const mockCategory = { _id: 'cat123', name: 'Desserts' };

      Category.findById.mockResolvedValue(mockCategory);
      blogRepository.create.mockResolvedValue(mockBlog);
      userRepository.incrementStats.mockResolvedValue(true);

      // Act
      await blogService.createBlog(userId, dataWithNullContent);

      // Assert
      expect(blogRepository.create).toHaveBeenCalledWith(
        expect.any(Object)
      );
    });
  });

  // ==================== DELETE BLOG ====================
  describe('deleteBlog', () => {
    // === Caso de éxito ===
    it('should delete blog successfully', async () => {
      // Arrange
      const blogId = 'blog123';
      const userId = 'user123';
      const mockBlog = {
        _id: blogId,
        author: { toString: () => userId },
        featuredImage: 'https://cloudinary.com/image.jpg',
        category: 'cat123',
        status: 'published'
      };

      blogRepository.findById.mockResolvedValue(mockBlog);
      deleteImage.mockResolvedValue(true);
      blogRepository.deleteById.mockResolvedValue(true);
      userRepository.incrementStats.mockResolvedValue(true);
      Category.findByIdAndUpdate = jest.fn().mockResolvedValue(true);

      // Act
      await blogService.deleteBlog(blogId, userId);

      // Assert
      expect(blogRepository.findById).toHaveBeenCalledWith(blogId, false);
      expect(deleteImage).toHaveBeenCalledWith('mikitchen/image');
      expect(blogRepository.deleteById).toHaveBeenCalledWith(blogId);
      // El servicio usa blog.author, no userId
      expect(userRepository.incrementStats).toHaveBeenCalledWith(mockBlog.author, { 'stats.blogsCount': -1 });
    });

    it('should allow admin to delete any blog', async () => {
      // Arrange
      const blogId = 'blog123';
      const adminId = 'admin123';
      const mockAuthorId = 'otheruser123';
      const mockBlog = {
        _id: blogId,
        author: { toString: () => mockAuthorId },
        featuredImage: 'https://cloudinary.com/image.jpg'
      };

      blogRepository.findById.mockResolvedValue(mockBlog);
      deleteImage.mockResolvedValue(true);
      blogRepository.deleteById.mockResolvedValue(true);
      userRepository.incrementStats.mockResolvedValue(true);

      // Act
      await blogService.deleteBlog(blogId, adminId, true);

      // Assert
      expect(blogRepository.deleteById).toHaveBeenCalled();
    });

    // === Casos de error ===
    it('should throw error if blog not found', async () => {
      // Arrange
      const blogId = 'nonexistent';
      blogRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        blogService.deleteBlog(blogId, 'user123')
      ).rejects.toEqual({
        statusCode: 404,
        message: 'Blog not found'
      });
    });

    it('should throw error if user is not author', async () => {
      // Arrange
      const blogId = 'blog123';
      const mockAuthorId = 'author123';
      const mockBlog = {
        _id: blogId,
        author: { toString: () => mockAuthorId }
      };
      blogRepository.findById.mockResolvedValue(mockBlog);

      // Act & Assert
      await expect(
        blogService.deleteBlog(blogId, 'otheruser123')
      ).rejects.toEqual({
        statusCode: 403,
        message: 'Not authorized to delete this blog'
      });
    });

    // === Edge cases ===
    it('should handle Cloudinary delete error gracefully', async () => {
      // Arrange
      const blogId = 'blog123';
      const userId = 'user123';
      const mockBlog = {
        _id: blogId,
        author: { toString: () => userId },
        featuredImage: 'https://cloudinary.com/image.jpg'
      };

      blogRepository.findById.mockResolvedValue(mockBlog);
      deleteImage.mockRejectedValue(new Error('Cloudinary error'));
      blogRepository.deleteById.mockResolvedValue(true);
      userRepository.incrementStats.mockResolvedValue(true);

      // Act & Assert
      // Should not throw, just continue with deletion
      await expect(
        blogService.deleteBlog(blogId, userId)
      ).resolves.not.toThrow();
    });

    it('should not call deleteImage if no featuredImage', async () => {
      // Arrange
      const blogId = 'blog123';
      const userId = 'user123';
      const mockBlog = {
        _id: blogId,
        author: { toString: () => userId },
        featuredImage: null
      };

      blogRepository.findById.mockResolvedValue(mockBlog);
      blogRepository.deleteById.mockResolvedValue(true);
      userRepository.incrementStats.mockResolvedValue(true);

      // Act
      await blogService.deleteBlog(blogId, userId);

      // Assert
      expect(deleteImage).not.toHaveBeenCalled();
    });
  });
});
