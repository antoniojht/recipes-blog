import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Access token lives in memory only — never persisted to localStorage
let accessToken: string | null = null;

export const setAccessToken = (token: string) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

export const clearAccessToken = () => {
  accessToken = null;
};

// Request interceptor to add auth header
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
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

      try {
        // refreshToken is sent automatically via HttpOnly cookie
        const response = await axios.post(`${API_URL}/auth/refresh`, undefined, {
          withCredentials: true,
        });

        const { accessToken: newAccess } = response.data;
        setAccessToken(newAccess);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        }

        return api(originalRequest);
      } catch (refreshError) {
        clearAccessToken();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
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
  refresh: () => api.post('/auth/refresh'),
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
  getBlogBySlug: (slug: string, signal?: AbortSignal) => api.get(`/blogs/slug/${slug}`, { signal }),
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
  getComments: (blogId: string, page = 1, signal?: AbortSignal) =>
    api.get(`/comments/blog/${blogId}`, { params: { page }, signal }),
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
  getCategories: (signal?: AbortSignal) => api.get('/categories', { signal }),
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
