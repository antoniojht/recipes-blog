// Helpers reutilizables para tests
const jwt = require('jsonwebtoken');

// Crear usuario de prueba con valores por defecto
const createTestUser = (overrides = {}) => {
  return {
    username: 'testuser',
    email: 'test@example.com',
    password: 'Password123',
    bio: 'Test bio',
    avatar: 'https://example.com/avatar.jpg',
    ...overrides
  };
};

// Crear blog de prueba con valores por defecto
const createTestBlog = (userId, overrides = {}) => {
  return {
    title: 'Test Blog Post',
    slug: 'test-blog-post',
    description: 'A test blog description',
    content: '<p>Test content</p>',
    recipe: ['Step 1', 'Step 2', 'Step 3'],
    category: 'desserts',
    tags: ['test', 'recipe'],
    imageUrl: 'https://example.com/image.jpg',
    author: userId,
    status: 'published',
    ...overrides
  };
};

// Crear comentario de prueba
const createTestComment = (userId, blogId, overrides = {}) => {
  return {
    content: 'This is a test comment',
    author: userId,
    blog: blogId,
    ...overrides
  };
};

// Generar token JWT de prueba
const generateTestToken = (userId, expiresIn = '1h') => {
  return jwt.sign(
    { userId },
    process.env.JWT_ACCESS_SECRET || 'test-secret',
    { expiresIn }
  );
};

// Generar refresh token de prueba
const generateTestRefreshToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET || 'test-refresh-secret',
    { expiresIn: '7d' }
  );
};

// Crear mock de request de Express
const mockRequest = (overrides = {}) => {
  return {
    body: {},
    params: {},
    query: {},
    headers: {},
    user: null,
    file: null,
    ...overrides
  };
};

// Crear mock de response de Express
const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.cookie = jest.fn().mockReturnValue(res);
  res.clearCookie = jest.fn().mockReturnValue(res);
  return res;
};

// Crear mock de next de Express
const mockNext = () => jest.fn();

// Esperar a que se resuelva una promesa
const waitForPromises = () => new Promise(setImmediate);

module.exports = {
  createTestUser,
  createTestBlog,
  createTestComment,
  generateTestToken,
  generateTestRefreshToken,
  mockRequest,
  mockResponse,
  mockNext,
  waitForPromises
};
