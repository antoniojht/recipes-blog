/**
 * Tests de jwt.js
 * Cobertura: 100% (Core function)
 */

const jwt = require('jsonwebtoken');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  generateTokens
} = require('../../../src/utils/jwt');

// Mock de dependencias
jest.mock('jsonwebtoken');
jest.mock('../../../src/config', () => ({
  config: {
    jwt: {
      accessSecret: 'test-access-secret',
      refreshSecret: 'test-refresh-secret',
      accessExpiresIn: '15m',
      refreshExpiresIn: '7d'
    }
  }
}));

describe('JWT Utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==================== GENERATE ACCESS TOKEN ====================
  describe('generateAccessToken', () => {
    // === Caso de éxito ===
    it('should generate access token successfully', () => {
      // Arrange
      const payload = { userId: 'user123', role: 'user' };
      const mockToken = 'mock.access.token';
      jwt.sign.mockReturnValue(mockToken);

      // Act
      const result = generateAccessToken(payload);

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        payload,
        'test-access-secret',
        { algorithm: 'HS256', expiresIn: '15m' }
      );
      expect(result).toBe(mockToken);
    });

    // === Edge cases ===
    it('should handle empty payload', () => {
      // Arrange
      const mockToken = 'mock.token';
      jwt.sign.mockReturnValue(mockToken);

      // Act
      const result = generateAccessToken({});

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        {},
        'test-access-secret',
        { algorithm: 'HS256', expiresIn: '15m' }
      );
      expect(result).toBe(mockToken);
    });

    it('should handle null payload', () => {
      // Arrange
      jwt.sign.mockReturnValue('token');

      // Act
      generateAccessToken(null);

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        null,
        'test-access-secret',
        { algorithm: 'HS256', expiresIn: '15m' }
      );
    });

    it('should handle payload with extra fields', () => {
      // Arrange
      const payload = {
        userId: 'user123',
        role: 'user',
        extra: 'field',
        nested: { data: 'value' }
      };
      jwt.sign.mockReturnValue('token');

      // Act
      generateAccessToken(payload);

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        payload,
        'test-access-secret',
        { algorithm: 'HS256', expiresIn: '15m' }
      );
    });
  });

  // ==================== GENERATE REFRESH TOKEN ====================
  describe('generateRefreshToken', () => {
    // === Caso de éxito ===
    it('should generate refresh token successfully', () => {
      // Arrange
      const payload = { userId: 'user123', role: 'user' };
      const mockToken = 'mock.refresh.token';
      jwt.sign.mockReturnValue(mockToken);

      // Act
      const result = generateRefreshToken(payload);

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        payload,
        'test-refresh-secret',
        { algorithm: 'HS256', expiresIn: '7d' }
      );
      expect(result).toBe(mockToken);
    });

    // === Edge cases ===
    it('should handle empty payload', () => {
      // Arrange
      jwt.sign.mockReturnValue('token');

      // Act
      generateRefreshToken({});

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        {},
        'test-refresh-secret',
        { algorithm: 'HS256', expiresIn: '7d' }
      );
    });

    it('should handle undefined payload', () => {
      // Arrange
      jwt.sign.mockReturnValue('token');

      // Act
      generateRefreshToken(undefined);

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        undefined,
        'test-refresh-secret',
        { algorithm: 'HS256', expiresIn: '7d' }
      );
    });
  });

  // ==================== VERIFY ACCESS TOKEN ====================
  describe('verifyAccessToken', () => {
    // === Caso de éxito ===
    it('should verify access token successfully', () => {
      // Arrange
      const token = 'valid.access.token';
      const mockDecoded = { userId: 'user123', role: 'user' };
      jwt.verify.mockReturnValue(mockDecoded);

      // Act
      const result = verifyAccessToken(token);

      // Assert
      expect(jwt.verify).toHaveBeenCalledWith(token, 'test-access-secret', { algorithms: ['HS256'] });
      expect(result).toEqual(mockDecoded);
    });

    // === Casos de error ===
    it('should throw error for invalid token', () => {
      // Arrange
      const token = 'invalid.token';
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Act & Assert
      expect(() => verifyAccessToken(token)).toThrow('Invalid token');
    });

    it('should throw error for expired token', () => {
      // Arrange
      const token = 'expired.token';
      const error = new Error('Token expired');
      error.name = 'TokenExpiredError';
      jwt.verify.mockImplementation(() => {
        throw error;
      });

      // Act & Assert
      expect(() => verifyAccessToken(token)).toThrow('Token expired');
    });

    // === Edge cases ===
    it('should handle null token', () => {
      // Arrange
      jwt.verify.mockImplementation(() => {
        throw new Error('jwt must be provided');
      });

      // Act & Assert
      expect(() => verifyAccessToken(null)).toThrow();
    });

    it('should handle empty string token', () => {
      // Arrange
      jwt.verify.mockImplementation(() => {
        throw new Error('jwt must be provided');
      });

      // Act & Assert
      expect(() => verifyAccessToken('')).toThrow();
    });

    it('should handle malformed token', () => {
      // Arrange
      jwt.verify.mockImplementation(() => {
        throw new Error('jwt malformed');
      });

      // Act & Assert
      expect(() => verifyAccessToken('malformed')).toThrow('jwt malformed');
    });
  });

  // ==================== VERIFY REFRESH TOKEN ====================
  describe('verifyRefreshToken', () => {
    // === Caso de éxito ===
    it('should verify refresh token successfully', () => {
      // Arrange
      const token = 'valid.refresh.token';
      const mockDecoded = { userId: 'user123', role: 'user' };
      jwt.verify.mockReturnValue(mockDecoded);

      // Act
      const result = verifyRefreshToken(token);

      // Assert
      expect(jwt.verify).toHaveBeenCalledWith(token, 'test-refresh-secret', { algorithms: ['HS256'] });
      expect(result).toEqual(mockDecoded);
    });

    // === Casos de error ===
    it('should throw error for invalid refresh token', () => {
      // Arrange
      const token = 'invalid.refresh.token';
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Act & Assert
      expect(() => verifyRefreshToken(token)).toThrow('Invalid token');
    });

    it('should throw error for expired refresh token', () => {
      // Arrange
      const token = 'expired.refresh.token';
      const error = new Error('Token expired');
      error.name = 'TokenExpiredError';
      jwt.verify.mockImplementation(() => {
        throw error;
      });

      // Act & Assert
      expect(() => verifyRefreshToken(token)).toThrow('Token expired');
    });

    // === Edge cases ===
    it('should handle undefined token', () => {
      // Arrange
      jwt.verify.mockImplementation(() => {
        throw new Error('jwt must be provided');
      });

      // Act & Assert
      expect(() => verifyRefreshToken(undefined)).toThrow();
    });
  });

  // ==================== GENERATE TOKENS ====================
  describe('generateTokens', () => {
    // === Caso de éxito ===
    it('should generate both tokens successfully', () => {
      // Arrange
      const userId = 'user123';
      const role = 'user';
      const mockAccessToken = 'mock.access.token';
      const mockRefreshToken = 'mock.refresh.token';
      
      jwt.sign
        .mockReturnValueOnce(mockAccessToken)
        .mockReturnValueOnce(mockRefreshToken);

      // Act
      const result = generateTokens(userId, role);

      // Assert
      expect(jwt.sign).toHaveBeenCalledTimes(2);
      expect(jwt.sign).toHaveBeenNthCalledWith(
        1,
        { userId, role },
        'test-access-secret',
        { algorithm: 'HS256', expiresIn: '15m' }
      );
      expect(jwt.sign).toHaveBeenNthCalledWith(
        2,
        { userId, role },
        'test-refresh-secret',
        { algorithm: 'HS256', expiresIn: '7d' }
      );
      expect(result).toEqual({
        accessToken: mockAccessToken,
        refreshToken: mockRefreshToken
      });
    });

    it('should work with admin role', () => {
      // Arrange
      const userId = 'admin123';
      const role = 'admin';
      jwt.sign
        .mockReturnValueOnce('access')
        .mockReturnValueOnce('refresh');

      // Act
      const result = generateTokens(userId, role);

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        { userId, role },
        expect.any(String),
        expect.any(Object)
      );
      expect(result.accessToken).toBe('access');
      expect(result.refreshToken).toBe('refresh');
    });

    // === Edge cases ===
    it('should handle null userId', () => {
      // Arrange
      jwt.sign
        .mockReturnValueOnce('access')
        .mockReturnValueOnce('refresh');

      // Act
      const result = generateTokens(null, 'user');

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        { userId: null, role: 'user' },
        expect.any(String),
        expect.any(Object)
      );
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should handle undefined role', () => {
      // Arrange
      jwt.sign
        .mockReturnValueOnce('access')
        .mockReturnValueOnce('refresh');

      // Act
      const result = generateTokens('user123', undefined);

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        { userId: 'user123', role: undefined },
        expect.any(String),
        expect.any(Object)
      );
      expect(result).toBeDefined();
    });

    it('should handle empty strings', () => {
      // Arrange
      jwt.sign
        .mockReturnValueOnce('access')
        .mockReturnValueOnce('refresh');

      // Act
      const result = generateTokens('', '');

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        { userId: '', role: '' },
        expect.any(String),
        expect.any(Object)
      );
      expect(result).toBeDefined();
    });

    it('should handle jwt.sign throwing error', () => {
      // Arrange
      jwt.sign.mockImplementation(() => {
        throw new Error('JWT signing failed');
      });

      // Act & Assert
      expect(() => generateTokens('user123', 'user')).toThrow('JWT signing failed');
    });
  });
});
