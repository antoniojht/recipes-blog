const { ValidationError } = require('../../shared/errors');
const { Difficulty, Ingredient } = require('../value-objects');

/**
 * Recipe Entity
 * Represents recipe information within a blog post.
 */
class Recipe {
  constructor({ prepTime, cookTime, servings, difficulty, ingredients, instructions }) {
    this.validate({ prepTime, cookTime, servings, difficulty, ingredients, instructions });

    this.prepTime = prepTime || 0;
    this.cookTime = cookTime || 0;
    this.servings = servings || 1;
    this.difficulty = difficulty; // Difficulty value object
    this.ingredients = ingredients || [];
    this.instructions = instructions || [];
  }

  validate({ prepTime, cookTime, servings, difficulty, ingredients, instructions }) {
    if (prepTime !== undefined && prepTime !== null && prepTime < 0) {
      throw new ValidationError('Prep time cannot be negative', 'recipe.prepTime');
    }

    if (cookTime !== undefined && cookTime !== null && cookTime < 0) {
      throw new ValidationError('Cook time cannot be negative', 'recipe.cookTime');
    }

    if (servings !== undefined && servings !== null && servings < 1) {
      throw new ValidationError('Servings must be at least 1', 'recipe.servings');
    }

    if (difficulty && !(difficulty instanceof Difficulty)) {
      throw new ValidationError('Difficulty must be a Difficulty value object', 'recipe.difficulty');
    }

    if (ingredients && !Array.isArray(ingredients)) {
      throw new ValidationError('Ingredients must be an array', 'recipe.ingredients');
    }

    if (ingredients && ingredients.length > 0) {
      ingredients.forEach((ing, index) => {
        if (!(ing instanceof Ingredient)) {
          throw new ValidationError(
            `Ingredient at index ${index} must be an Ingredient value object`,
            'recipe.ingredients'
          );
        }
      });
    }

    if (instructions && !Array.isArray(instructions)) {
      throw new ValidationError('Instructions must be an array', 'recipe.instructions');
    }

    if (instructions && instructions.length > 0) {
      instructions.forEach((inst, index) => {
        if (!inst.step || !inst.content) {
          throw new ValidationError(
            `Instruction at index ${index} must have step and content`,
            'recipe.instructions'
          );
        }
      });
    }
  }

  /**
   * Factory method from plain object
   */
  static fromPlainObject(obj) {
    if (!obj) return null;

    return new Recipe({
      prepTime: obj.prepTime,
      cookTime: obj.cookTime,
      servings: obj.servings,
      difficulty: obj.difficulty ? Difficulty.fromString(obj.difficulty) : Difficulty.medium(),
      ingredients: obj.ingredients
        ? obj.ingredients.map((ing) => Ingredient.fromPlainObject(ing))
        : [],
      instructions: obj.instructions || [],
    });
  }

  /**
   * Convert to plain object for persistence
   */
  toPlainObject() {
    return {
      prepTime: this.prepTime,
      cookTime: this.cookTime,
      servings: this.servings,
      difficulty: this.difficulty.toString(),
      ingredients: this.ingredients.map((ing) => ing.toPlainObject()),
      instructions: this.instructions,
    };
  }

  /**
   * Get total time (prep + cook)
   */
  getTotalTime() {
    return this.prepTime + this.cookTime;
  }

  /**
   * Check if recipe is complete (has ingredients and instructions)
   */
  isComplete() {
    return this.ingredients.length > 0 && this.instructions.length > 0;
  }
}

module.exports = Recipe;
