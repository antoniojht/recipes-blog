const { ValidationError } = require('../../shared/errors');

/**
 * Difficulty Value Object
 * Represents the cooking difficulty level of a recipe.
 */
class Difficulty {
  static EASY = 'easy';
  static MEDIUM = 'medium';
  static HARD = 'hard';

  static VALID_LEVELS = [
    Difficulty.EASY,
    Difficulty.MEDIUM,
    Difficulty.HARD,
  ];

  constructor(value) {
    if (!Difficulty.VALID_LEVELS.includes(value)) {
      throw new ValidationError(
        `Invalid difficulty level: ${value}. Must be one of: ${Difficulty.VALID_LEVELS.join(', ')}`,
        'difficulty'
      );
    }
    this.value = value;
  }

  static fromString(value) {
    return new Difficulty(value);
  }

  static easy() {
    return new Difficulty(Difficulty.EASY);
  }

  static medium() {
    return new Difficulty(Difficulty.MEDIUM);
  }

  static hard() {
    return new Difficulty(Difficulty.HARD);
  }

  isEasy() {
    return this.value === Difficulty.EASY;
  }

  isMedium() {
    return this.value === Difficulty.MEDIUM;
  }

  isHard() {
    return this.value === Difficulty.HARD;
  }

  toString() {
    return this.value;
  }

  equals(other) {
    return other instanceof Difficulty && this.value === other.value;
  }
}

module.exports = Difficulty;
