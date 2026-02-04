export interface User {
  id: string;
  email: string;
  username: string;
  role: 'admin' | 'user';
  profile: {
    displayName: string;
    bio: string;
    avatar: string;
    location: string;
    socialLinks: {
      website?: string;
      twitter?: string;
      instagram?: string;
      youtube?: string;
    };
  };
  stats: {
    blogsCount: number;
    followersCount: number;
    followingCount: number;
  };
  status: 'active' | 'banned' | 'suspended';
  emailVerified: boolean;
  createdAt: string;
  isFollowing?: boolean;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  blogsCount: number;
}

export interface Ingredient {
  name: string;
  amount: string;
  unit: string;
}

export interface Instruction {
  step: number;
  content: string;
  image?: string;
}

export interface Recipe {
  prepTime: number;
  cookTime: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  ingredients: Ingredient[];
  instructions: Instruction[];
}

export interface Blog {
  _id: string;
  author: User;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  recipe: Recipe;
  category: Category;
  tags: string[];
  status: 'draft' | 'pending' | 'published' | 'rejected';
  rejectionReason?: string;
  stats: {
    views: number;
    likes: number;
    comments: number;
    favorites: number;
  };
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  hasLiked?: boolean;
  hasFavorited?: boolean;
}

export interface Comment {
  _id: string;
  blog: string;
  author: User;
  parent?: string;
  content: string;
  likes: number;
  status: 'active' | 'hidden' | 'deleted';
  createdAt: string;
  hasLiked?: boolean;
  replies?: Comment[];
  totalReplies?: number;
}

export interface Notification {
  _id: string;
  recipient: string;
  sender?: User;
  type: 'new_follower' | 'blog_like' | 'blog_comment' | 'comment_reply' | 'blog_approved' | 'blog_rejected' | 'new_blog_from_following';
  relatedBlog?: { _id: string; title: string; slug: string };
  message: string;
  read: boolean;
  createdAt: string;
}

export interface Report {
  _id: string;
  reporter: User;
  targetType: 'blog' | 'comment' | 'user';
  targetBlog?: Blog;
  targetComment?: Comment;
  targetUser?: User;
  reason: 'spam' | 'inappropriate' | 'harassment' | 'copyright' | 'other';
  description: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  reviewedBy?: User;
  reviewNotes?: string;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiResponse<T> {
  message?: string;
  data?: T;
  error?: string;
}
