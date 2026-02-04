// Fixtures - Datos de prueba reutilizables
const mongoose = require('mongoose');

// Usuarios de ejemplo
const fixtures = {
  users: [
    {
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
      username: 'chef_maria',
      email: 'maria@example.com',
      password: '$2a$10$abcdefghijklmnopqrstuvwxyz123456789', // Hash de "Password123"
      bio: 'Professional chef specializing in Italian cuisine',
      avatar: 'https://example.com/maria.jpg',
      followersCount: 150,
      followingCount: 80,
      blogsCount: 25
    },
    {
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439012'),
      username: 'baker_john',
      email: 'john@example.com',
      password: '$2a$10$abcdefghijklmnopqrstuvwxyz123456789',
      bio: 'Baker and pastry enthusiast',
      avatar: 'https://example.com/john.jpg',
      followersCount: 89,
      followingCount: 120,
      blogsCount: 15
    },
    {
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439013'),
      username: 'admin_user',
      email: 'admin@example.com',
      password: '$2a$10$abcdefghijklmnopqrstuvwxyz123456789',
      role: 'admin',
      bio: 'Platform administrator',
      avatar: 'https://example.com/admin.jpg'
    }
  ],
  
  // Blogs de ejemplo
  blogs: [
    {
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439021'),
      title: 'Perfect Chocolate Cake',
      slug: 'perfect-chocolate-cake',
      description: 'A moist and delicious chocolate cake recipe',
      content: '<p>Learn how to make the perfect chocolate cake...</p>',
      recipe: [
        'Preheat oven to 350°F',
        'Mix dry ingredients',
        'Add wet ingredients',
        'Bake for 30 minutes'
      ],
      category: new mongoose.Types.ObjectId('507f1f77bcf86cd799439031'),
      tags: ['chocolate', 'dessert', 'baking'],
      imageUrl: 'https://example.com/chocolate-cake.jpg',
      author: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
      status: 'published',
      likesCount: 45,
      commentsCount: 12,
      favoritesCount: 23,
      viewsCount: 350
    },
    {
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439022'),
      title: 'Italian Carbonara',
      slug: 'italian-carbonara',
      description: 'Authentic Italian carbonara pasta',
      content: '<p>Traditional carbonara recipe from Rome...</p>',
      recipe: [
        'Boil pasta',
        'Cook guanciale',
        'Mix eggs and cheese',
        'Combine everything'
      ],
      category: new mongoose.Types.ObjectId('507f1f77bcf86cd799439032'),
      tags: ['pasta', 'italian', 'main-course'],
      imageUrl: 'https://example.com/carbonara.jpg',
      author: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
      status: 'published',
      likesCount: 67,
      commentsCount: 18,
      favoritesCount: 34,
      viewsCount: 520
    }
  ],
  
  // Categorías de ejemplo
  categories: [
    {
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439031'),
      name: 'Desserts',
      slug: 'desserts',
      description: 'Sweet treats and desserts',
      blogsCount: 45
    },
    {
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439032'),
      name: 'Main Courses',
      slug: 'main-courses',
      description: 'Main course recipes',
      blogsCount: 78
    }
  ],
  
  // Comentarios de ejemplo
  comments: [
    {
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439041'),
      content: 'Amazing recipe! I made it for my family and everyone loved it.',
      author: new mongoose.Types.ObjectId('507f1f77bcf86cd799439012'),
      blog: new mongoose.Types.ObjectId('507f1f77bcf86cd799439021'),
      likesCount: 5
    }
  ]
};

module.exports = fixtures;
