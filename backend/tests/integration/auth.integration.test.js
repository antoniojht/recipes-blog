/**
 * Integration Tests - Auth Flow
 * Tests de flujo completo de autenticación
 */

const request = require('supertest');
const mongoose = require('mongoose');
const { connectDB, closeDB, clearDB } = require('../mocks/mockDatabase');
const { User } = require('../../src/models/User');

// Importar la app
let app;

describe('Integration: Auth Flow', () => {
  beforeAll(async () => {
    await connectDB();
    
    // Configurar variables de entorno de prueba
    process.env.JWT_ACCESS_SECRET = 'test-secret';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
    process.env.JWT_ACCESS_EXPIRES_IN = '15m';
    process.env.JWT_REFRESH_EXPIRES_IN = '7d';
    
    // Importar app después de configurar env vars
    app = require('../../src/app');
  });

  afterAll(async () => {
    await closeDB();
  });

  afterEach(async () => {
    await clearDB();
  });

  describe('Complete Auth Flow', () => {
    it('should complete full auth flow: register → login → get profile → logout', async () => {
      // PASO 1: Registro
      const registerData = {
        email: 'integrationtest@example.com',
        username: 'integrationuser',
        password: 'Password123'
      };

      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(registerData)
        .expect(201);

      expect(registerResponse.body).toHaveProperty('accessToken');
      expect(registerResponse.body).toHaveProperty('refreshToken');
      expect(registerResponse.body.user).toMatchObject({
        email: registerData.email,
        username: registerData.username
      });

      const { accessToken, refreshToken } = registerResponse.body;

      // PASO 2: Login
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: registerData.email,
          password: registerData.password
        })
        .expect(200);

      expect(loginResponse.body).toHaveProperty('accessToken');
      expect(loginResponse.body.user.email).toBe(registerData.email);

      const loginAccessToken = loginResponse.body.accessToken;

      // PASO 3: Get Profile
      const profileResponse = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${loginAccessToken}`)
        .expect(200);

      expect(profileResponse.body.user).toMatchObject({
        email: registerData.email,
        username: registerData.username
      });

      // PASO 4: Logout
      const logoutResponse = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${loginAccessToken}`)
        .expect(200);

      expect(logoutResponse.body.message).toBe('Logged out successfully');
    });

    it('should refresh access token', async () => {
      // PASO 1: Registro
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'refresh@example.com',
          username: 'refreshuser',
          password: 'Password123'
        })
        .expect(201);

      const { refreshToken } = registerResponse.body;

      // PASO 2: Refresh Token
      const refreshResponse = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(refreshResponse.body).toHaveProperty('accessToken');
      expect(refreshResponse.body).toHaveProperty('refreshToken');
      expect(refreshResponse.body.message).toBe('Token refreshed');
    });

    it('should reject duplicate email registration', async () => {
      // PASO 1: Primer registro
      await request(app)
        .post('/api/auth/register')
        .send({
          email: 'duplicate@example.com',
          username: 'user1',
          password: 'Password123'
        })
        .expect(201);

      // PASO 2: Intento de registro con mismo email
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'duplicate@example.com',
          username: 'user2',
          password: 'Password123'
        })
        .expect(400);

      expect(response.body.message).toContain('already in use');
    });

    it('should reject invalid credentials', async () => {
      // PASO 1: Registro
      await request(app)
        .post('/api/auth/register')
        .send({
          email: 'valid@example.com',
          username: 'validuser',
          password: 'Password123'
        })
        .expect(201);

      // PASO 2: Login con contraseña incorrecta
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'valid@example.com',
          password: 'WrongPassword123'
        })
        .expect(401);

      expect(response.body.message).toContain('Invalid');
    });

    it('should reject access without token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401);

      expect(response.body.message).toContain('token');
    });
  });
});
