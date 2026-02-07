/**
 * Blog Response DTO
 * Data Transfer Object for blog responses to clients.
 * Converts domain aggregates to API-friendly format.
 */
class BlogResponseDto {
  constructor(blog) {
    this.id = blog.id;
    this.author = blog.author; // Populated user object
    this.title = blog.title;
    this.slug = blog.slug.toString();
    this.excerpt = blog.excerpt;
    this.content = blog.content;
    this.featuredImage = blog.featuredImage;
    this.recipe = blog.recipe ? this.mapRecipe(blog.recipe) : null;
    this.category = blog.category; // Populated category object
    this.tags = blog.tags;
    this.status = blog.status.toString();
    this.rejectionReason = blog.rejectionReason;
    this.stats = blog.stats;
    this.publishedAt = blog.publishedAt;
    this.createdAt = blog.createdAt;
    this.updatedAt = blog.updatedAt;
  }

  mapRecipe(recipe) {
    return {
      prepTime: recipe.prepTime,
      cookTime: recipe.cookTime,
      totalTime: recipe.getTotalTime(),
      servings: recipe.servings,
      difficulty: recipe.difficulty.toString(),
      ingredients: recipe.ingredients.map((ing) => ing.toPlainObject()),
      instructions: recipe.instructions,
    };
  }
}

module.exports = BlogResponseDto;
