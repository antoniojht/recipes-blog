const IUseCase = require('../../shared/interfaces/IUseCase');
const { NotFoundError, AuthorizationError } = require('../../shared/errors');
const Recipe = require('../../../domain/blog/entities/Recipe.entity');
const { Difficulty, Ingredient } = require('../../../domain/blog/value-objects');
const BlogMapper = require('../mappers/BlogMapper');

/**
 * Update Blog Use Case
 *
 * Updates an existing blog's content.
 * Only draft and rejected blogs can be edited.
 * Only author can edit their own blogs (unless admin).
 */
class UpdateBlogUseCase extends IUseCase {
  constructor(blogRepository) {
    super();
    this.blogRepository = blogRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input
   * @param {string} input.blogId - Blog ID to update
   * @param {string} input.userId - Current user ID
   * @param {string} input.userRole - Current user role
   * @param {Object} input.data - Update data
   * @returns {Promise<BlogResponseDto>}
   */
  async execute(input) {
    const { blogId, userId, userRole, data } = input;

    // Find blog
    const blog = await this.blogRepository.findById(blogId);

    if (!blog) {
      throw new NotFoundError(`Blog not found: ${blogId}`, 'Blog');
    }

    // Check authorization
    if (!blog.canBeEditedBy(userId, userRole)) {
      throw new AuthorizationError('You are not authorized to edit this blog');
    }

    // Parse recipe if provided
    let recipe = undefined;
    if (data.recipe !== undefined) {
      recipe = data.recipe ? this.parseRecipe(data.recipe) : null;
    }

    // Update blog aggregate (enforces business rules)
    blog.updateContent({
      title: data.title,
      content: data.content,
      excerpt: data.excerpt,
      featuredImage: data.featuredImage,
      category: data.category,
      tags: data.tags,
      recipe,
    });

    // Save to repository
    const updatedBlog = await this.blogRepository.save(blog);

    // Return DTO
    return BlogMapper.toDto(updatedBlog);
  }

  /**
   * Parse recipe data into Recipe entity
   */
  parseRecipe(data) {
    if (!data) return null;

    // Parse ingredients
    const ingredients = (data.ingredients || []).map((ing) => {
      return new Ingredient(ing.name, ing.quantity || ing.amount, ing.unit);
    });

    // Parse instructions
    const instructions = (data.instructions || []).map((inst, index) => ({
      step: inst.step || index + 1,
      content: inst.content,
      image: inst.image || null,
    }));

    // Parse difficulty
    const difficulty = data.difficulty
      ? Difficulty.fromString(data.difficulty)
      : Difficulty.medium();

    return new Recipe({
      prepTime: data.prepTime || 0,
      cookTime: data.cookTime || 0,
      servings: data.servings || 1,
      difficulty,
      ingredients,
      instructions,
    });
  }
}

module.exports = UpdateBlogUseCase;
