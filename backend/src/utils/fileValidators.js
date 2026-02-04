/**
 * File Validator System - Open/Closed Principle
 * Extensible validation system for different file types
 * New validators can be added without modifying existing code
 */

const sharp = require('sharp');
const fs = require('fs');

/**
 * Base File Validator (Interface)
 * All specific validators must implement this interface
 */
class FileValidator {
  constructor(config = {}) {
    this.config = config;
  }

  /**
   * Validate file
   * @param {string} filePath - Path to file
   * @returns {Promise<Object>} Validation result
   */
  async validate(filePath) {
    throw new Error('validate() must be implemented');
  }

  /**
   * Check file existence and size
   */
  async checkBasics(filePath, maxSize) {
    if (!fs.existsSync(filePath)) {
      return {
        valid: false,
        error: 'File does not exist',
      };
    }

    const stats = fs.statSync(filePath);
    
    if (stats.size > maxSize) {
      return {
        valid: false,
        error: `File size exceeds ${maxSize / 1024 / 1024}MB limit`,
      };
    }

    if (stats.size === 0) {
      return {
        valid: false,
        error: 'File is empty',
      };
    }

    return { valid: true, stats };
  }
}

/**
 * Image Validator
 */
class ImageValidator extends FileValidator {
  constructor(config = {}) {
    super({
      maxSize: config.maxSize || 5 * 1024 * 1024, // 5MB
      maxDimension: config.maxDimension || 4096,
      minDimension: config.minDimension || 100,
      allowedFormats: config.allowedFormats || ['jpeg', 'jpg', 'png', 'webp', 'gif'],
      ...config,
    });
  }

  async validate(filePath) {
    try {
      // Check basics
      const basicCheck = await this.checkBasics(filePath, this.config.maxSize);
      if (!basicCheck.valid) return basicCheck;

      // Validate image content
      const metadata = await sharp(filePath).metadata();

      // Validate format
      if (!this.config.allowedFormats.includes(metadata.format)) {
        return {
          valid: false,
          error: `Invalid image format. Allowed: ${this.config.allowedFormats.join(', ')}`,
        };
      }

      // Validate dimensions
      if (metadata.width > this.config.maxDimension || metadata.height > this.config.maxDimension) {
        return {
          valid: false,
          error: `Image dimensions exceed maximum of ${this.config.maxDimension}px`,
        };
      }

      if (metadata.width < this.config.minDimension || metadata.height < this.config.minDimension) {
        return {
          valid: false,
          error: `Image dimensions below minimum of ${this.config.minDimension}px`,
        };
      }

      return {
        valid: true,
        metadata: {
          width: metadata.width,
          height: metadata.height,
          format: metadata.format,
          size: basicCheck.stats.size,
        },
      };
    } catch (error) {
      return {
        valid: false,
        error: 'Invalid image file or corrupted data',
      };
    }
  }
}

/**
 * PDF Validator
 */
class PDFValidator extends FileValidator {
  constructor(config = {}) {
    super({
      maxSize: config.maxSize || 10 * 1024 * 1024, // 10MB
      maxPages: config.maxPages || 50,
      ...config,
    });
  }

  async validate(filePath) {
    try {
      // Check basics
      const basicCheck = await this.checkBasics(filePath, this.config.maxSize);
      if (!basicCheck.valid) return basicCheck;

      // Read first bytes to check PDF signature
      const buffer = fs.readFileSync(filePath);
      const header = buffer.slice(0, 5).toString();

      if (header !== '%PDF-') {
        return {
          valid: false,
          error: 'Invalid PDF file',
        };
      }

      // Additional validations can be added with pdf-parse or similar library
      return {
        valid: true,
        metadata: {
          size: basicCheck.stats.size,
          type: 'pdf',
        },
      };
    } catch (error) {
      return {
        valid: false,
        error: 'Invalid PDF file or corrupted data',
      };
    }
  }
}

/**
 * Video Validator
 */
class VideoValidator extends FileValidator {
  constructor(config = {}) {
    super({
      maxSize: config.maxSize || 50 * 1024 * 1024, // 50MB
      allowedFormats: config.allowedFormats || ['mp4', 'webm', 'mov'],
      maxDuration: config.maxDuration || 300, // 5 minutes in seconds
      ...config,
    });
  }

  async validate(filePath) {
    try {
      // Check basics
      const basicCheck = await this.checkBasics(filePath, this.config.maxSize);
      if (!basicCheck.valid) return basicCheck;

      // Read first bytes to check video signature
      const buffer = fs.readFileSync(filePath, { start: 0, end: 12 });
      
      // Check for common video signatures
      const signature = buffer.toString('hex');
      const validSignatures = [
        '000000', // MP4
        '1a45dfa3', // WebM
      ];

      const isValid = validSignatures.some(sig => signature.includes(sig));

      if (!isValid) {
        return {
          valid: false,
          error: 'Invalid video file format',
        };
      }

      // Additional validations can be added with ffprobe or similar
      return {
        valid: true,
        metadata: {
          size: basicCheck.stats.size,
          type: 'video',
        },
      };
    } catch (error) {
      return {
        valid: false,
        error: 'Invalid video file or corrupted data',
      };
    }
  }
}

/**
 * Document Validator (for .doc, .docx, .txt)
 */
class DocumentValidator extends FileValidator {
  constructor(config = {}) {
    super({
      maxSize: config.maxSize || 5 * 1024 * 1024, // 5MB
      allowedExtensions: config.allowedExtensions || ['.txt', '.doc', '.docx'],
      ...config,
    });
  }

  async validate(filePath) {
    try {
      // Check basics
      const basicCheck = await this.checkBasics(filePath, this.config.maxSize);
      if (!basicCheck.valid) return basicCheck;

      // Check file extension
      const ext = filePath.substring(filePath.lastIndexOf('.')).toLowerCase();
      
      if (!this.config.allowedExtensions.includes(ext)) {
        return {
          valid: false,
          error: `Invalid document format. Allowed: ${this.config.allowedExtensions.join(', ')}`,
        };
      }

      return {
        valid: true,
        metadata: {
          size: basicCheck.stats.size,
          type: 'document',
          extension: ext,
        },
      };
    } catch (error) {
      return {
        valid: false,
        error: 'Invalid document file',
      };
    }
  }
}

/**
 * File Validator Factory
 * Creates appropriate validator based on file type
 */
class FileValidatorFactory {
  static validators = {
    image: ImageValidator,
    pdf: PDFValidator,
    video: VideoValidator,
    document: DocumentValidator,
  };

  /**
   * Register a new validator type
   * Allows extending without modifying existing code (Open/Closed Principle)
   */
  static register(type, validatorClass) {
    this.validators[type] = validatorClass;
  }

  /**
   * Create validator instance
   */
  static create(type, config = {}) {
    const ValidatorClass = this.validators[type];
    
    if (!ValidatorClass) {
      throw new Error(`Unknown validator type: ${type}`);
    }

    return new ValidatorClass(config);
  }

  /**
   * Get available validator types
   */
  static getAvailableTypes() {
    return Object.keys(this.validators);
  }
}

module.exports = {
  FileValidator,
  ImageValidator,
  PDFValidator,
  VideoValidator,
  DocumentValidator,
  FileValidatorFactory,
};
