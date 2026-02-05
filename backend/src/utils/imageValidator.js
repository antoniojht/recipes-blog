const sharp = require('sharp');
const { promisify } = require('util');
const fs = require('fs');
const path = require('path');

/**
 * Validates image file before upload to Cloudinary
 * This utility provides additional security checks beyond just file extension
 */

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_DIMENSION = 4096; // 4096px max width or height
const MIN_DIMENSION = 100; // 100px min width or height

/**
 * Validates an image file
 * @param {string} filePath - Path to the image file
 * @returns {Promise<Object>} Validation result
 */
const validateImage = async (filePath) => {
  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return {
        valid: false,
        error: 'File does not exist',
      };
    }

    // Check file size
    const stats = fs.statSync(filePath);
    if (stats.size > MAX_FILE_SIZE) {
      return {
        valid: false,
        error: `File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`,
      };
    }

    if (stats.size === 0) {
      return {
        valid: false,
        error: 'File is empty',
      };
    }

    // Use sharp to validate actual image content
    const metadata = await sharp(filePath).metadata();

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(`image/${metadata.format}`)) {
      return {
        valid: false,
        error: `Invalid image format. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}`,
      };
    }

    // Validate dimensions
    if (metadata.width > MAX_DIMENSION || metadata.height > MAX_DIMENSION) {
      return {
        valid: false,
        error: `Image dimensions exceed maximum of ${MAX_DIMENSION}px`,
      };
    }

    if (metadata.width < MIN_DIMENSION || metadata.height < MIN_DIMENSION) {
      return {
        valid: false,
        error: `Image dimensions below minimum of ${MIN_DIMENSION}px`,
      };
    }

    return {
      valid: true,
      metadata: {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        size: stats.size,
      },
    };
  } catch (error) {
    return {
      valid: false,
      error: 'Invalid image file or corrupted data',
    };
  }
};

// In-memory store for upload tracking (Map of userId -> {count, resetAt})
// In production, this should be replaced with Redis or database storage
const uploadTracking = new Map();

// Cleanup expired entries every hour
setInterval(() => {
  const now = Date.now();
  for (const [userId, data] of uploadTracking.entries()) {
    if (now > data.resetAt) {
      uploadTracking.delete(userId);
    }
  }
}, 60 * 60 * 1000);

/**
 * Checks if user has exceeded upload quota
 * @param {string} userId - User ID
 * @param {number} fileSize - Size of file to upload
 * @returns {Promise<Object>} Quota check result
 */
const checkUploadQuota = async (userId, fileSize) => {
  const MAX_UPLOADS_PER_DAY = 50;
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  const now = Date.now();
  let userData = uploadTracking.get(userId);

  // Initialize or reset if expired
  if (!userData || now > userData.resetAt) {
    userData = {
      count: 0,
      resetAt: now + ONE_DAY_MS,
    };
    uploadTracking.set(userId, userData);
  }

  // Check quota
  if (userData.count >= MAX_UPLOADS_PER_DAY) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: new Date(userData.resetAt),
    };
  }

  // Increment count
  userData.count++;
  uploadTracking.set(userId, userData);

  return {
    allowed: true,
    remaining: MAX_UPLOADS_PER_DAY - userData.count,
  };
};

/**
 * Sanitizes filename to prevent path traversal attacks
 * @param {string} filename - Original filename
 * @returns {string} Sanitized filename
 */
const sanitizeFilename = (filename) => {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_') // Replace special chars
    .replace(/\.{2,}/g, '.') // Remove multiple dots
    .replace(/^\./, '') // Remove leading dot
    .substring(0, 255); // Limit length
};

module.exports = {
  validateImage,
  checkUploadQuota,
  sanitizeFilename,
  MAX_FILE_SIZE,
  MAX_DIMENSION,
  MIN_DIMENSION,
  ALLOWED_MIME_TYPES,
};
