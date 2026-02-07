const { ValidationError } = require('../../shared/errors');

/**
 * Ingredient Value Object
 * Represents a single ingredient in a recipe.
 */
class Ingredient {
  constructor(name, quantity = null, unit = null) {
    this.validate(name, quantity, unit);

    this.name = name.trim();
    this.quantity = quantity;
    this.unit = unit ? unit.trim() : null;
  }

  validate(name, quantity, unit) {
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      throw new ValidationError('Ingredient name is required', 'ingredient.name');
    }

    if (name.trim().length > 100) {
      throw new ValidationError('Ingredient name must be at most 100 characters', 'ingredient.name');
    }

    if (quantity !== null && quantity !== undefined) {
      if (typeof quantity !== 'number' || quantity <= 0) {
        throw new ValidationError('Ingredient quantity must be a positive number', 'ingredient.quantity');
      }
    }

    if (unit && typeof unit !== 'string') {
      throw new ValidationError('Ingredient unit must be a string', 'ingredient.unit');
    }

    if (unit && unit.trim().length > 20) {
      throw new ValidationError('Ingredient unit must be at most 20 characters', 'ingredient.unit');
    }
  }

  static fromPlainObject(obj) {
    return new Ingredient(obj.name, obj.quantity, obj.unit);
  }

  toPlainObject() {
    return {
      name: this.name,
      quantity: this.quantity,
      unit: this.unit,
    };
  }

  toString() {
    let str = this.name;
    if (this.quantity) {
      str = `${this.quantity}${this.unit ? ' ' + this.unit : ''} ${str}`;
    }
    return str;
  }

  equals(other) {
    return (
      other instanceof Ingredient &&
      this.name === other.name &&
      this.quantity === other.quantity &&
      this.unit === other.unit
    );
  }
}

module.exports = Ingredient;
