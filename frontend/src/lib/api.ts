import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token management
let accessToken: string | null = null;
let refreshToken: string | null = null;

export const setTokens = (access: string, refresh: string) => {
  accessToken = access;
  refreshToken = refresh;
  if (typeof window !== 'undefined') {
    localStorage.setItem('accessToken', access);
    localStorage.setItem('refreshToken', refresh);
  }
};

export const getTokens = () => {
  if (typeof window !== 'undefined') {
    accessToken = localStorage.getItem('accessToken');
    refreshToken = localStorage.getItem('refreshToken');
  }
  return { accessToken, refreshToken };
};

export const clearTokens = () => {
  accessToken = null;
  refreshToken = null;
  if (typeof window !== 'undefined') {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
};

// Request interceptor to add auth header
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { accessToken: token } = getTokens();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const { refreshToken: refresh } = getTokens();

      if (refresh) {
        try {
          const response = await axios.post(`${API_URL}/auth/refresh`, {
            refreshToken: refresh,
          });

          const { accessToken: newAccess, refreshToken: newRefresh } = response.data;
          setTokens(newAccess, newRefresh);

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          }

          return api(originalRequest);
        } catch (refreshError) {
          clearTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (data: { email: string; username: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  refresh: (token: string) => api.post('/auth/refresh', { refreshToken: token }),
  getMe: () => api.get('/auth/me'),
};

// User API
export const userApi = {
  getProfile: (username: string) => api.get(`/users/${username}`),
  updateProfile: (data: Record<string, unknown>) => api.put('/users/profile', data),
  followUser: (userId: string) => api.post(`/users/${userId}/follow`),
  unfollowUser: (userId: string) => api.delete(`/users/${userId}/follow`),
  getFollowers: (userId: string, page = 1) =>
    api.get(`/users/${userId}/followers`, { params: { page } }),
  getFollowing: (userId: string, page = 1) =>
    api.get(`/users/${userId}/following`, { params: { page } }),
  getUserBlogs: (userId: string, page = 1) =>
    api.get(`/users/${userId}/blogs`, { params: { page } }),
};

// Blog API
export const blogApi = {
  getBlogs: (params?: Record<string, unknown>) => api.get('/blogs', { params }),
  getBlogBySlug: (slug: string) => api.get(`/blogs/slug/${slug}`),
  getFeed: (page = 1) => api.get('/blogs/feed', { params: { page } }),
  getMyBlogs: (params?: Record<string, unknown>) => api.get('/blogs/my', { params }),
  getFavorites: (page = 1) => api.get('/blogs/favorites', { params: { page } }),
  createBlog: (data: Record<string, unknown>) => api.post('/blogs', data),
  updateBlog: (id: string, data: Record<string, unknown>) => api.put(`/blogs/${id}`, data),
  deleteBlog: (id: string) => api.delete(`/blogs/${id}`),
  likeBlog: (id: string) => api.post(`/blogs/${id}/like`),
  favoriteBlog: (id: string) => api.post(`/blogs/${id}/favorite`),
};

// Comment API
export const commentApi = {
  getComments: (blogId: string, page = 1) =>
    api.get(`/comments/blog/${blogId}`, { params: { page } }),
  getReplies: (commentId: string, page = 1) =>
    api.get(`/comments/${commentId}/replies`, { params: { page } }),
  createComment: (blogId: string, content: string) =>
    api.post(`/comments/blog/${blogId}`, { content }),
  replyToComment: (blogId: string, commentId: string, content: string) =>
    api.post(`/comments/blog/${blogId}/reply/${commentId}`, { content }),
  deleteComment: (commentId: string) => api.delete(`/comments/${commentId}`),
  likeComment: (commentId: string) => api.post(`/comments/${commentId}/like`),
};

// Notification API
export const notificationApi = {
  getNotifications: (params?: Record<string, unknown>) =>
    api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id: string) => api.delete(`/notifications/${id}`),
};

// Category API
export const categoryApi = {
  getCategories: () => api.get('/categories'),
  getCategoryBySlug: (slug: string) => api.get(`/categories/${slug}`),
};

// Admin API
export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params?: Record<string, unknown>) => api.get('/admin/users', { params }),
  updateUserStatus: (id: string, status: string) =>
    api.put(`/admin/users/${id}/status`, { status }),
  updateUserRole: (id: string, role: string) =>
    api.put(`/admin/users/${id}/role`, { role }),
  getAllBlogs: (params?: Record<string, unknown>) => api.get('/admin/blogs', { params }),
  getPendingBlogs: (page = 1) =>
    api.get('/admin/blogs/pending', { params: { page } }),
  approveBlog: (id: string) => api.put(`/admin/blogs/${id}/approve`),
  rejectBlog: (id: string, reason?: string) =>
    api.put(`/admin/blogs/${id}/reject`, { reason }),
  deleteBlog: (id: string) => api.delete(`/admin/blogs/${id}`),
  getReports: (params?: Record<string, unknown>) => api.get('/admin/reports', { params }),
  updateReport: (id: string, data: { status: string; reviewNotes?: string }) =>
    api.put(`/admin/reports/${id}`, data),
  createReport: (data: {
    targetType: string;
    targetId: string;
    reason: string;
    description?: string;
  }) => api.post('/admin/reports', data),
  createCategory: (data: { name: string; description?: string; image?: string }) =>
    api.post('/categories', data),
  updateCategory: (id: string, data: Record<string, unknown>) =>
    api.put(`/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/categories/${id}`),
};

export default api;
