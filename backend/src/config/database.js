const mongoose = require('mongoose');
const { config } = require('./index');

mongoose.set('strictQuery', true);
mongoose.set('sanitizeFilter', true);

const connectDatabase = async () => {
  try {
    await mongoose.connect(config.mongodb.uri, {
      maxPoolSize: 10, // Limit connection pool
      minPoolSize: 2,
      socketTimeoutMS: 45000,
      serverSelectionTimeoutMS: 5000,
      family: 4, // Use IPv4
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Graceful disconnection helper
const disconnectDatabase = async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB disconnected successfully');
  } catch (error) {
    console.error('MongoDB disconnection error:', error);
    throw error;
  }
};

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB error:', err);
});

exports.connectDatabase = connectDatabase;
exports.disconnectDatabase = disconnectDatabase;
