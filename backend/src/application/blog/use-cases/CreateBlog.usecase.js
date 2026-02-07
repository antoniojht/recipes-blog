const IUseCase = require('../../shared/interfaces/IUseCase');
const Blog = require('../../../domain/blog/aggregates/Blog.aggregate');
const Recipe = require('../../../domain/blog/entities/Recipe.entity');
const { Difficulty, Ingredient } = require('../../../domain/blog/value-objects');
const BlogMapper = require('../mappers/BlogMapper');
const { ValidationError } = require('../../../domain/shared/errors');

/**
 * Create Blog Use Case
 *
 * Creates a new blog in draft status.
 * Business rules enforced by Blog aggregate.
 */
class CreateBlogUseCase extends IUseCase {
  constructor(blogRepository) {
    super();
    this.blogRepository = blogRepository;
  }

  /**
   * Execute the use case
   * @param {Object} input - Input data
   * @param {string} input.userId - Author ID
   * @param {string} input.title - Blog title
   * @param {string} input.content - Blog content (HTML)
   * @param {string} input.excerpt - Short description (optional)
   * @param {string} input.featuredImage - Image URL (optional)
   * @param {string} input.category - Category ID (optional)
   * @param {string[]} input.tags - Tags array (optional)
   * @param {Object} input.recipe - Recipe data (optional)
   * @returns {Promise<BlogResponseDto>}
   */
  async execute(input) {
    const {
      userId,
      title,
      content,
      excerpt,
      featuredImage,
      category,
      tags,
      recipe: recipeData,
    } = input;

    // Validate user ID
    if (!userId) {
      throw new ValidationError('User ID is required', 'userId');
    }

    // Parse recipe if provided
    let recipe = null;
    if (recipeData) {
      recipe = this.parseRecipe(recipeData);
    }

    // Create blog aggregate (enforces business rules)
    const blog = Blog.create({
      authorId: userId,
      title,
      content,
      excerpt,
      featuredImage,
      category,
      tags,
      recipe,
    });

    // Save to repository
    const savedBlog = await this.blogRepository.save(blog);

    // Return DTO
    return BlogMapper.toDto(savedBlog);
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

module.exports = CreateBlogUseCase;
