const mongoose = require('mongoose');

/**
 * Transaction Manager for MongoDB operations.
 * Provides ACID guarantees for multi-document operations.
 *
 * Usage:
 *   await transactionManager.executeInTransaction(async (session) => {
 *     await repo1.save(entity, { session });
 *     await repo2.delete(id, { session });
 *   });
 */
class MongoTransactionManager {
  /**
   * Execute a function within a MongoDB transaction
   * @param {Function} work - Async function that receives a session parameter
   * @returns {Promise<any>} - Result of the work function
   */
  async executeInTransaction(work) {
    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const result = await work(session);

      await session.commitTransaction();
      return result;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  /**
   * Check if transactions are supported (requires replica set)
   */
  async isTransactionSupported() {
    try {
      const admin = mongoose.connection.db.admin();
      const result = await admin.replSetGetStatus();
      return !!result;
    } catch (error) {
      return false;
    }
  }
}

module.exports = MongoTransactionManager;
