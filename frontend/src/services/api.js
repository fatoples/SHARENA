const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const BASE_URL = `${API_ORIGIN}/api`;

function toQuery(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      q.append(k, v);
    }
  });
  const str = q.toString();
  return str ? `?${str}` : '';
}

function getAuthHeaders(extra = {}) {
  const token = localStorage.getItem('sharena_token');
  const headers = { ...extra };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function request(endpoint, options = {}) {
  const headers = getAuthHeaders({
    'Content-Type': 'application/json',
    ...(options.headers || {})
  });

  const config = { ...options, headers };
  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      const token = localStorage.getItem('sharena_token');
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

async function uploadFormData(endpoint, formData, fallbackMsg) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: formData
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || fallbackMsg);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  auth: {
    register: (body) => request('/auth/register', { method: 'POST', body }),
    login: (body) => request('/auth/login', { method: 'POST', body }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me')
  },

  users: {
    getProfile: () => request('/users/profile'),
    updateProfile: (body) => request('/users/profile', { method: 'PUT', body }),
    changePassword: (body) => request('/users/password', { method: 'PUT', body }),
    getPublicProfile: (id) => request(`/users/${id}/public`)
  },

  categories: {
    getAll: () => request('/categories')
  },

  products: {
    getAll: (params = {}) => request(`/products${toQuery(params)}`),
    getById: (id) => request(`/products/${id}`),
    getReviews: (id) => request(`/products/${id}/reviews`),
    create: (body) => request('/products', { method: 'POST', body }),
    update: (id, body) => request(`/products/${id}`, { method: 'PUT', body }),
    delete: (id) => request(`/products/${id}`, { method: 'DELETE' })
  },

  bookings: {
    getAll: (params = {}) => request(`/bookings${toQuery(params)}`),
    getById: (id) => request(`/bookings/${id}`),
    create: (body) => request('/bookings', { method: 'POST', body }),
    updateStatus: (id, body) => request(`/bookings/${id}/status`, { method: 'PATCH', body }),
    addConditionReport: (id, body) => request(`/bookings/${id}/condition-report`, { method: 'POST', body }),
    fileDispute: (id, body) => request(`/bookings/${id}/dispute`, { method: 'POST', body })
  },

  payments: {
    simulate: (body) => request('/payments/simulate', { method: 'POST', body }),
    getHistory: () => request('/payments/history')
  },

  reviews: {
    create: (body) => request('/reviews', { method: 'POST', body }),
    getMy: () => request('/reviews/my')
  },

  uploads: {
    uploadImage: (file, folder = 'products') => {
      const formData = new FormData();
      formData.append('image', file);
      return uploadFormData(
        `/uploads${toQuery({ folder })}`,
        formData,
        'Gagal mengunggah gambar.'
      );
    },
    uploadImages: (files, folder = 'products') => {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append('images', file));
      return uploadFormData(
        `/uploads/multiple${toQuery({ folder })}`,
        formData,
        'Gagal mengunggah beberapa gambar.'
      );
    }
  },

  favorites: {
    getAll: () => request('/favorites'),
    add: (productId) => request('/favorites', { method: 'POST', body: { product_id: productId } }),
    remove: (productId) => request(`/favorites/${productId}`, { method: 'DELETE' })
  },

  notifications: {
    getAll: () => request('/notifications'),
    markAsRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
    markAllAsRead: () => request('/notifications/read-all', { method: 'PATCH' })
  },

  owner: {
    getDashboard: () => request('/owner/dashboard'),
    getProducts: () => request('/owner/products'),
    getBookings: (params = {}) => request(`/owner/bookings${toQuery(params)}`),
    getRevenue: () => request('/owner/revenue'),
    getReviews: () => request('/owner/reviews')
  },

  admin: {
    getDashboard: () => request('/admin/dashboard'),
    getUsers: (params = {}) => request(`/admin/users${toQuery(params)}`),
    updateUserStatus: (id, body) => request(`/admin/users/${id}/status`, { method: 'PATCH', body }),
    getProducts: (params = {}) => request(`/admin/products${toQuery(params)}`),
    updateProductStatus: (id, body) => request(`/admin/products/${id}/status`, { method: 'PATCH', body }),
    getBookings: (params = {}) => request(`/admin/bookings${toQuery(params)}`),
    getDisputes: () => request('/admin/disputes'),
    resolveDispute: (id, body) => request(`/admin/disputes/${id}`, { method: 'PATCH', body }),
    getCategories: () => request('/admin/categories'),
    createCategory: (body) => request('/admin/categories', { method: 'POST', body }),
    updateCategory: (id, body) => request(`/admin/categories/${id}`, { method: 'PUT', body }),
    deleteCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE' }),
    getReviews: () => request('/admin/reviews'),
    deleteReview: (id) => request(`/admin/reviews/${id}`, { method: 'DELETE' }),
    getLogs: () => request('/admin/logs'),
    getAnalytics: (params = {}) => request(`/admin/analytics${toQuery(params)}`),
    exportAnalytics: async (params = {}) => {
      const response = await fetch(`${BASE_URL}/admin/analytics/export${toQuery(params)}`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) {
        throw new Error(`Gagal mengekspor laporan (${response.status})`);
      }
      return response.blob();
    }
  },

  impact: {
    getStats: () => request('/impact')
  }
};
