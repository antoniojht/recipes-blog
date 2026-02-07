/**
 * Interface for all Use Cases.
 * Use cases orchestrate business logic and coordinate between domain and infrastructure.
 *
 * All use case classes should implement this interface by providing an execute() method.
 */
class IUseCase {
  /**
   * Execute the use case
   * @param {Object} input - Input DTO for the use case
   * @returns {Promise<Object>} - Output DTO from the use case
   */
  async execute(input) {
    throw new Error('execute() must be implemented by use case class');
  }
}

module.exports = IUseCase;
