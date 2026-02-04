// Mock de Cloudinary
const mockCloudinary = {
  uploader: {
    upload: jest.fn((file) => {
      return Promise.resolve({
        secure_url: 'https://cloudinary.test/image.jpg',
        public_id: 'test_public_id_123'
      });
    }),
    destroy: jest.fn((publicId) => {
      return Promise.resolve({
        result: 'ok'
      });
    })
  },
  config: jest.fn()
};

// Resetear mocks
const resetCloudinaryMocks = () => {
  mockCloudinary.uploader.upload.mockClear();
  mockCloudinary.uploader.destroy.mockClear();
};

// Simular error de Cloudinary
const mockCloudinaryError = (method = 'upload') => {
  mockCloudinary.uploader[method].mockRejectedValueOnce(
    new Error('Cloudinary upload failed')
  );
};

module.exports = {
  mockCloudinary,
  resetCloudinaryMocks,
  mockCloudinaryError
};
