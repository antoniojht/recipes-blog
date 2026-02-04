const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongoServer;

// Iniciar base de datos en memoria antes de todos los tests
const connectDB = async () => {
  try {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('MongoDB Memory Server conectado');
  } catch (error) {
    console.error('Error al conectar MongoDB Memory Server:', error);
    throw error;
  }
};

// Cerrar base de datos después de todos los tests
const closeDB = async () => {
  try {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    if (mongoServer) {
      await mongoServer.stop();
    }
    console.log('MongoDB Memory Server desconectado');
  } catch (error) {
    console.error('Error al cerrar MongoDB Memory Server:', error);
    throw error;
  }
};

// Limpiar todas las colecciones después de cada test
const clearDB = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
};

module.exports = {
  connectDB,
  closeDB,
  clearDB
};
