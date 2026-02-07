const mongoose = require('mongoose');
const { config } = require('../config');
const { User } = require('../models/User');
const { Category } = require('../models/Category');

const categories = [
  { name: 'Postres', description: 'Dulces y postres para endulzar tu día' },
  { name: 'Desayunos', description: 'Recetas para comenzar el día con energía' },
  { name: 'Ensaladas', description: 'Opciones frescas y saludables' },
  { name: 'Sopas', description: 'Caldos y sopas reconfortantes' },
  { name: 'Carnes', description: 'Recetas con carnes rojas y blancas' },
  { name: 'Pescados', description: 'Mariscos y pescados del mar' },
  { name: 'Pastas', description: 'Pastas italianas y más' },
  { name: 'Vegetariano', description: 'Opciones sin carne' },
  { name: 'Bebidas', description: 'Cócteles, jugos y bebidas' },
  { name: 'Panadería', description: 'Panes, bollos y masas' },
];

async function seed() {
  try {
    await mongoose.connect(config.mongodb.uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('✅ Connected to MongoDB');

    // Create admin user
    const adminExists = await User.findOne({ email: 'admin@mikitchen.com' });
    if (!adminExists) {
      await User.create({
        email: 'admin@mikitchen.com',
        username: 'admin',
        password: 'admin123',
        role: 'admin',
        profile: {
          displayName: 'Administrador',
          bio: 'Administrador del sistema miKitchen',
        },
      });
      console.log('Admin user created: admin@mikitchen.com / admin123');
    } else {
      console.log('Admin user already exists');
    }

    // Create demo user
    const demoExists = await User.findOne({ email: 'demo@mikitchen.com' });
    if (!demoExists) {
      await User.create({
        email: 'demo@mikitchen.com',
        username: 'demo',
        password: 'demo123',
        role: 'user',
        profile: {
          displayName: 'Usuario Demo',
          bio: 'Usuario de demostración',
        },
      });
      console.log('Demo user created: demo@mikitchen.com / demo123');
    } else {
      console.log('Demo user already exists');
    }

    // Create categories
    for (const cat of categories) {
      const exists = await Category.findOne({ name: cat.name });
      if (!exists) {
        await Category.create(cat);
        console.log(`Category created: ${cat.name}`);
      }
    }
    console.log('Categories seeded');

    console.log('✅ Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    if (error.name === 'MongooseServerSelectionError') {
      console.error('💡 Make sure MongoDB is running: docker-compose up -d');
    }
    process.exit(1);
  }
}

seed();
