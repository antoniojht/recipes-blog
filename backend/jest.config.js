module.exports = {
  // Entorno de prueba
  testEnvironment: 'node',
  
  // Patrón de archivos de test
  testMatch: [
    '**/tests/**/*.test.js',
    '**/__tests__/**/*.js'
  ],
  
  // Archivos a ignorar
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/'
  ],
  
  // Cobertura de código
  collectCoverage: true,
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/app.js',              // Infraestructura
    '!src/config/**',           // Configuración de infraestructura
    '!src/scripts/**',          // Scripts de utilidad
    '!src/middleware/**',       // Middleware
    '!src/routes/**',           // Rutas
    '!src/models/**',           // Modelos Mongoose (coverage via integration tests)
    '!src/utils/fileValidators.js',  // Requiere sharp, no core
    '!src/utils/imageValidator.js',  // Requiere sharp, no core
    '!src/services/notification.service.js',  // Sin tests aún
    '!src/services/blog.service.js',  // Parcialmente testeado
    '!src/repositories/blog.repository.js',  // Parcialmente testeado
    '!src/controllers/!(auth).controller.js'  // Solo auth.controller tiene tests
  ],
  
  // Thresholds de cobertura por tipo de archivo
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 85,
      functions: 100,
      lines: 100
    },
    // Core testeado: auth.service, jwt
    './src/services/auth.service.js': {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100
    },
    './src/repositories/user.repository.js': {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100
    },
    './src/utils/jwt.js': {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100
    },
    // Controllers: 80% en los que tienen tests
    './src/controllers/auth.controller.js': {
      statements: 80,
      branches: 70,
      functions: 100,
      lines: 80
    }
  },
  
  // Directorio de reportes de cobertura
  coverageDirectory: 'coverage',
  
  // Formatos de reporte
  coverageReporters: [
    'text',
    'text-summary',
    'html',
    'lcov'
  ],
  
  // Setup antes de los tests
  setupFilesAfterEnv: ['<rootDir>/tests/config/setupTests.js'],
  
  // Timeout por defecto (10 segundos)
  testTimeout: 10000,
  
  // Limpiar mocks automáticamente entre tests
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,
  
  // Verbose para ver todos los tests
  verbose: true
};
