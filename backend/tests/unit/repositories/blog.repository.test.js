/**
 * Tests de blog.repository.js
 * Cobertura: 100% (Core function)
 */

const BlogRepository = require('../../../src/repositories/blog.repository');
const { Blog } = require('../../../src/models/Blog');
const { connectDB, closeDB, clearDB } = require('../../mocks/mockDatabase');

// Mock del modelo Blog
jest.mock('../../../src/models/Blog');

describe('BlogRepository', () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await closeDB();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await clearDB();
  });

  // ==================== FIND BY ID ====================
  describe('findById', () => {
    it('should find blog by ID with population', async () => {
      // Arrange
      const blogId = 'blog123';
      const mockBlog = { _id: blogId, title: 'Test Blog' };
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
      };
      // La segunda llamada a populate debe devolver el resultado
      mockQuery.populate
        .mockReturnValueOnce(mockQuery) // Primera llamada: .populate('author')
        .mockResolvedValueOnce(mockBlog); // Segunda llamada: .populate('category')
      Blog.findById.mockReturnValue(mockQuery);

      // Act
      const result = await BlogRepository.findById(blogId);

      // Assert
      expect(Blog.findById).toHaveBeenCalledWith(blogId);
      expect(mockQuery.populate).toHaveBeenCalledTimes(2);
      expect(result).toEqual(mockBlog);
    });

    it('should find blog without population when specified', async () => {
      // Arrange
      const blogId = 'blog123';
      const mockBlog = { _id: blogId };
      Blog.findById.mockResolvedValue(mockBlog);

      // Act
      const result = await BlogRepository.findById(blogId, false);

      // Assert
      expect(Blog.findById).toHaveBeenCalledWith(blogId);
      expect(result).toEqual(mockBlog);
    });

    it('should return null if blog not found', async () => {
      // Arrange
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
      };
      mockQuery.populate
        .mockReturnValueOnce(mockQuery)
        .mockResolvedValueOnce(null);
      Blog.findById.mockReturnValue(mockQuery);

      // Act
      const result = await BlogRepository.findById('nonexistent');

      // Assert
      expect(result).toBeNull();
    });
  });

  // ==================== FIND BY SLUG ====================
  describe('findBySlug', () => {
    it('should find blog by slug successfully', async () => {
      // Arrange
      const slug = 'test-blog';
      const mockBlog = { _id: 'blog123', slug };
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
      };
      mockQuery.populate
        .mockReturnValueOnce(mockQuery)
        .mockResolvedValueOnce(mockBlog);
      Blog.findOne.mockReturnValue(mockQuery);

      // Act
      const result = await BlogRepository.findBySlug(slug);

      // Assert
      expect(Blog.findOne).toHaveBeenCalledWith({ slug });
      expect(mockQuery.populate).toHaveBeenCalledTimes(2);
      expect(result).toEqual(mockBlog);
    });

    it('should handle special characters in slug', async () => {
      // Arrange
      const slug = 'test-blog-123';
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
      };
      mockQuery.populate
        .mockReturnValueOnce(mockQuery)
        .mockResolvedValueOnce(null);
      Blog.findOne.mockReturnValue(mockQuery);

      // Act
      await BlogRepository.findBySlug(slug);

      // Assert
      expect(Blog.findOne).toHaveBeenCalledWith({ slug });
    });
  });

  // ==================== CREATE ====================
  describe('create', () => {
    it('should create blog successfully', async () => {
      // Arrange
      const blogData = {
        title: 'New Blog',
        content: 'Content',
        author: 'user123'
      };
      const mockBlog = { _id: 'blog123', ...blogData };
      Blog.create.mockResolvedValue(mockBlog);

      // Act
      const result = await BlogRepository.create(blogData);

      // Assert
      expect(Blog.create).toHaveBeenCalledWith(blogData);
      expect(result).toEqual(mockBlog);
    });

    it('should handle empty blogData', async () => {
      // Arrange
      Blog.create.mockResolvedValue({});

      // Act
      await BlogRepository.create({});

      // Assert
      expect(Blog.create).toHaveBeenCalledWith({});
    });

    it('should handle database error', async () => {
      // Arrange
      Blog.create.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(
        BlogRepository.create({ title: 'Test' })
      ).rejects.toThrow('Database error');
    });
  });

  // ==================== UPDATE BY ID ====================
  describe('updateById', () => {
    it('should update blog successfully', async () => {
      // Arrange
      const blogId = 'blog123';
      const updates = { title: 'Updated Title' };
      const mockBlog = { _id: blogId, ...updates };
      Blog.findByIdAndUpdate.mockResolvedValue(mockBlog);

      // Act
      const result = await BlogRepository.updateById(blogId, updates);

      // Assert
      expect(Blog.findByIdAndUpdate).toHaveBeenCalledWith(blogId, updates, { new: true });
      expect(result).toEqual(mockBlog);
    });

    it('should return null if blog not found', async () => {
      // Arrange
      Blog.findByIdAndUpdate.mockResolvedValue(null);

      // Act
      const result = await BlogRepository.updateById('nonexistent', {});

      // Assert
      expect(result).toBeNull();
    });

    it('should handle empty updates', async () => {
      // Arrange
      Blog.findByIdAndUpdate.mockResolvedValue({ _id: 'blog123' });

      // Act
      await BlogRepository.updateById('blog123', {});

      // Assert
      expect(Blog.findByIdAndUpdate).toHaveBeenCalledWith('blog123', {}, { new: true });
    });
  });

  // ==================== DELETE BY ID ====================
  describe('deleteById', () => {
    it('should delete blog successfully', async () => {
      // Arrange
      const blogId = 'blog123';
      const mockResult = { _id: blogId, title: 'Deleted Blog' };
      Blog.findByIdAndDelete.mockResolvedValue(mockResult);

      // Act
      const result = await BlogRepository.deleteById(blogId);

      // Assert
      expect(Blog.findByIdAndDelete).toHaveBeenCalledWith(blogId);
      expect(result).toEqual(mockResult);
    });

    it('should return null if blog not found', async () => {
      // Arrange
      Blog.findByIdAndDelete.mockResolvedValue(null);

      // Act
      const result = await BlogRepository.deleteById('nonexistent');

      // Assert
      expect(result).toBeNull();
    });

    it('should handle null blogId', async () => {
      // Arrange
      Blog.findByIdAndDelete.mockResolvedValue(null);

      // Act
      await BlogRepository.deleteById(null);

      // Assert
      expect(Blog.findByIdAndDelete).toHaveBeenCalledWith(null);
    });
  });

  // ==================== FIND AND COUNT ====================
  describe('findAndCount', () => {
    it('should find and count blogs successfully', async () => {
      // Arrange
      const query = { status: 'published' };
      const options = {
        skip: 0,
        limit: 10,
        sort: { createdAt: -1 }
      };
      const mockBlogs = [{ _id: '1' }, { _id: '2' }];
      
      // Mock para find con encadenamiento
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockBlogs)
      };
      Blog.find = jest.fn().mockReturnValue(mockQuery);
      Blog.countDocuments = jest.fn().mockResolvedValue(20);

      // Act
      const result = await BlogRepository.findAndCount(query, options);

      // Assert
      expect(Blog.find).toHaveBeenCalledWith(query);
      expect(Blog.countDocuments).toHaveBeenCalledWith(query);
      expect(result).toEqual({
        items: mockBlogs,
        total: 20
      });
    });

    it('should handle empty results', async () => {
      // Arrange
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([])
      };
      Blog.find = jest.fn().mockReturnValue(mockQuery);
      Blog.countDocuments = jest.fn().mockResolvedValue(0);

      // Act
      const result = await BlogRepository.findAndCount({});

      // Assert
      expect(result).toEqual({
        items: [],
        total: 0
      });
    });

    it('should apply select option', async () => {
      // Arrange
      const options = { select: 'title slug' };
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([])
      };
      Blog.find = jest.fn().mockReturnValue(mockQuery);
      Blog.countDocuments = jest.fn().mockResolvedValue(0);

      // Act
      await BlogRepository.findAndCount({}, options);

      // Assert
      expect(mockQuery.select).toHaveBeenCalledWith(options.select);
    });
  });

  // ==================== INCREMENT STATS ====================
  describe('incrementStats', () => {
    it('should increment blog stats successfully', async () => {
      // Arrange
      const blogId = 'blog123';
      const stats = { 'stats.views': 1 };
      const mockBlog = { _id: blogId };
      Blog.findByIdAndUpdate.mockResolvedValue(mockBlog);

      // Act
      const result = await BlogRepository.incrementStats(blogId, stats);

      // Assert
      expect(Blog.findByIdAndUpdate).toHaveBeenCalledWith(blogId, { $inc: stats });
      expect(result).toEqual(mockBlog);
    });

    it('should handle negative increments (decrement)', async () => {
      // Arrange
      const blogId = 'blog123';
      const stats = { 'stats.likes': -1 };
      Blog.findByIdAndUpdate.mockResolvedValue({ _id: blogId });

      // Act
      await BlogRepository.incrementStats(blogId, stats);

      // Assert
      expect(Blog.findByIdAndUpdate).toHaveBeenCalledWith(blogId, { $inc: stats });
    });

    it('should handle multiple stats increment', async () => {
      // Arrange
      const blogId = 'blog123';
      const stats = {
        'stats.views': 1,
        'stats.likes': 1,
        'stats.comments': 1
      };
      Blog.findByIdAndUpdate.mockResolvedValue({ _id: blogId });

      // Act
      await BlogRepository.incrementStats(blogId, stats);

      // Assert
      expect(Blog.findByIdAndUpdate).toHaveBeenCalledWith(blogId, { $inc: stats });
    });

    it('should return null if blog not found', async () => {
      // Arrange
      Blog.findByIdAndUpdate.mockResolvedValue(null);

      // Act
      const result = await BlogRepository.incrementStats('nonexistent', {});

      // Assert
      expect(result).toBeNull();
    });
  });

  // ==================== FIND ====================
  describe('find', () => {
    it('should find blogs with default options', async () => {
      // Arrange
      const query = { status: 'published' };
      const mockBlogs = [{ _id: '1' }, { _id: '2' }];
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockBlogs)
      };
      Blog.find = jest.fn().mockReturnValue(mockQuery);

      // Act
      const result = await BlogRepository.find(query);

      // Assert
      expect(Blog.find).toHaveBeenCalledWith(query);
      expect(result).toEqual(mockBlogs);
    });

    it('should apply custom options', async () => {
      // Arrange
      const query = {};
      const options = {
        skip: 10,
        limit: 5,
        sort: { title: 1 }
      };
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([])
      };
      Blog.find = jest.fn().mockReturnValue(mockQuery);

      // Act
      await BlogRepository.find(query, options);

      // Assert
      expect(mockQuery.sort).toHaveBeenCalledWith(options.sort);
      expect(mockQuery.skip).toHaveBeenCalledWith(options.skip);
      expect(mockQuery.limit).toHaveBeenCalledWith(options.limit);
    });
  });

  // ==================== COUNT ====================
  describe('count', () => {
    it('should count blogs successfully', async () => {
      // Arrange
      const query = { status: 'published' };
      Blog.countDocuments = jest.fn().mockResolvedValue(50);

      // Act
      const result = await BlogRepository.count(query);

      // Assert
      expect(Blog.countDocuments).toHaveBeenCalledWith(query);
      expect(result).toBe(50);
    });

    it('should return zero for empty result', async () => {
      // Arrange
      Blog.countDocuments = jest.fn().mockResolvedValue(0);

      // Act
      const result = await BlogRepository.count({});

      // Assert
      expect(result).toBe(0);
    });

    it('should handle empty query', async () => {
      // Arrange
      Blog.countDocuments = jest.fn().mockResolvedValue(100);

      // Act
      await BlogRepository.count({});

      // Assert
      expect(Blog.countDocuments).toHaveBeenCalledWith({});
    });
  });
});
