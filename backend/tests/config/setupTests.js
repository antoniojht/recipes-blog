// Setup global para todos los tests
require('dotenv').config({ path: '.env.test' });

// Configuración global de timeouts
jest.setTimeout(10000);

// Mock de consola para evitar logs en tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};

// Limpiar mocks después de cada test
afterEach(() => {
  jest.clearAllMocks();
});
