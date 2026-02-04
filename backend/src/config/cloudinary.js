const cloudinary = require('cloudinary').v2;
const { config } = require('./index');

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

const uploadImage = async (filePath, folder = 'mikitchen') => {
  const result = await cloudinary.uploader.upload(filePath, {
    folder,
    transformation: [
      { width: 1200, height: 800, crop: 'limit' },
      { quality: 'auto' },
      { fetch_format: 'auto' },
    ],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

const deleteImage = async (publicId) => {
  await cloudinary.uploader.destroy(publicId);
};

exports.uploadImage = uploadImage;
exports.deleteImage = deleteImage;
