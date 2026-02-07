const dotenv = require('dotenv');

dotenv.config();

// Warn if NODE_ENV is not set
if (!process.env.NODE_ENV) {
  console.warn('⚠️  NODE_ENV not defined, defaulting to development mode');
}

// Validate critical environment variables
const nodeEnv = process.env.NODE_ENV || 'development';
if (nodeEnv !== 'test') {
  if (!process.env.JWT_ACCESS_SECRET) {
    throw new Error('JWT_ACCESS_SECRET is required. Please set it in .env file.');
  }
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_REFRESH_SECRET is required. Please set it in .env file.');
  }
}

const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv,

  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/mikitchen',
  },

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },

  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },

  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
};

if (!config.jwt.accessSecret || !config.jwt.refreshSecret) {
  throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be set in environment variables');
}

exports.config = config;
