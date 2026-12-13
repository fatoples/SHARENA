const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const BASE_URL = `${API_ORIGIN}/api`;

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('sharena_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      // If token expired or unauthorized on private endpoint
      if (token && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/register')) {
        localStorage.removeItem('sharena_token');
        localStorage.removeItem('sharena_user');
      }
    }
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  auth: {
    register: (body) => request('/auth/register', { method: 'POST', body }),
    login: (body) => request('/auth/login', { method: 'POST', body }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me')
  },

  // Users
  users: {
    getProfile: () => request('/users/profile'),
    updateProfile: (body) => request('/users/profile', { method: 'PUT', body }),
    changePassword: (body) => request('/users/password', { method: 'PUT', body }),
    getPublicProfile: (id) => request(`/users/${id}/public`)
  },

  // Categories
  categories: {
    getAll: () => request('/categories')
  },

  // Products
  products: {
    getAll: (params = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') q.append(k, v);
      });
      return request(`/products?${q.toString()}`);
    },
    getById: (id) => request(`/products/${id}`),
    getReviews: (id) => request(`/products/${id}/reviews`),
    create: (body) => request('/products', { method: 'POST', body }),
    update: (id, body) => request(`/products/${id}`, { method: 'PUT', body }),
    delete: (id) => request(`/products/${id}`, { method: 'DELETE' })
  },

  // Bookings
  bookings: {
    getAll: (params = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') q.append(k, v);
      });
      return request(`/bookings?${q.toString()}`);
    },
    getById: (id) => request(`/bookings/${id}`),
    create: (body) => request('/bookings', { method: 'POST', body }),
    updateStatus: (id, body) => request(`/bookings/${id}/status`, { method: 'PATCH', body }),
    addConditionReport: (id, body) => request(`/bookings/${id}/condition-report`, { method: 'POST', body }),
    fileDispute: (id, body) => request(`/bookings/${id}/dispute`, { method: 'POST', body })
  },

  // Payments
  payments: {
    simulate: (body) => request('/payments/simulate', { method: 'POST', body }),
    getHistory: () => request('/payments/history')
  },

  // Reviews
  reviews: {
    create: (body) => request('/reviews', { method: 'POST', body }),
    getMy: () => request('/reviews/my')
  },

  // Uploads
  uploads: {
    uploadImage: async (file, folder = 'products') => {
      const token = localStorage.getItem('sharena_token');
      const formData = new FormData();
      formData.append('image', file);
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const response = await fetch(`${BASE_URL}/uploads?folder=${encodeURIComponent(folder)}`, {
        method: 'POST',
        headers,
        body: formData
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = new Error(data.message || 'Gagal mengunggah gambar.');
        error.status = response.status;
        throw error;
      }
      return data;
    },
    uploadImages: async (files, folder = 'products') => {
      const token = localStorage.getItem('sharena_token');
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append('images', file));
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const response = await fetch(`${BASE_URL}/uploads/multiple?folder=${encodeURIComponent(folder)}`, {
        method: 'POST',
        headers,
        body: formData
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = new Error(data.message || 'Gagal mengunggah beberapa gambar.');
        error.status = response.status;
        throw error;
      }
      return data;
    }
  },

  // Favorites
  favorites: {
    getAll: () => request('/favorites'),
    add: (productId) => request('/favorites', { method: 'POST', body: { product_id: productId } }),
    remove: (productId) => request(`/favorites/${productId}`, { method: 'DELETE' })
  },

  // Notifications
  notifications: {
    getAll: () => request('/notifications'),
    markAsRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
    markAllAsRead: () => request('/notifications/read-all', { method: 'PATCH' })
  },

  // Owner
  owner: {
    getDashboard: () => request('/owner/dashboard'),
    getProducts: () => request('/owner/products'),
    getBookings: (params = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') q.append(k, v);
      });
      return request(`/owner/bookings?${q.toString()}`);
    },
    getRevenue: () => request('/owner/revenue'),
    getReviews: () => request('/owner/reviews')
  },

  // Admin
  admin: {
    getDashboard: () => request('/admin/dashboard'),
    getUsers: (params = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') q.append(k, v);
      });
      return request(`/admin/users?${q.toString()}`);
    },
    updateUserStatus: (id, body) => request(`/admin/users/${id}/status`, { method: 'PATCH', body }),
    getProducts: (params = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') q.append(k, v);
      });
      return request(`/admin/products?${q.toString()}`);
    },
    updateProductStatus: (id, body) => request(`/admin/products/${id}/status`, { method: 'PATCH', body }),
    getBookings: (params = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') q.append(k, v);
      });
      return request(`/admin/bookings?${q.toString()}`);
    },
    getDisputes: () => request('/admin/disputes'),
    resolveDispute: (id, body) => request(`/admin/disputes/${id}`, { method: 'PATCH', body }),
    getCategories: () => request('/admin/categories'),
    createCategory: (body) => request('/admin/categories', { method: 'POST', body }),
    updateCategory: (id, body) => request(`/admin/categories/${id}`, { method: 'PUT', body }),
    deleteCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE' }),
    getReviews: () => request('/admin/reviews'),
    deleteReview: (id) => request(`/admin/reviews/${id}`, { method: 'DELETE' }),
    getLogs: () => request('/admin/logs'),
    getAnalytics: (params = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') q.append(k, v);
      });
      return request(`/admin/analytics?${q.toString()}`);
    },
    exportAnalytics: async (params = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') q.append(k, v);
      });
      const token = localStorage.getItem('sharena_token');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const response = await fetch(`${BASE_URL}/admin/analytics/export?${q.toString()}`, { headers });
      if (!response.ok) {
        throw new Error(`Gagal mengekspor laporan (${response.status})`);
      }
      return response.blob();
    }
  },

  // Impact
  impact: {
    getStats: () => request('/impact')
  }
};
