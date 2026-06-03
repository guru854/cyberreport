// ============================================================
// services/api.js — Centralized API Client
// All API calls go through here for consistent error handling
// ============================================================

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('accessToken');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }
  
  // Don't set Content-Type for FormData (let browser set it with boundary)
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({ success: false, error: 'Invalid JSON response' }));

    if (!response.ok) {
      // Handle token expiry — try to refresh
      if (response.status === 401 && data.code === 'TOKEN_EXPIRED') {
        const refreshed = await tryRefreshToken();
        if (refreshed) {
          // Retry original request with new token
          config.headers.Authorization = `Bearer ${localStorage.getItem('accessToken')}`;
          const retryResponse = await fetch(`${BASE_URL}${endpoint}`, config);
          const retryData = await retryResponse.json();
          if (!retryResponse.ok) throw new ApiError(retryData.error || 'Request failed', retryResponse.status, retryData.details);
          return retryData;
        }
      }
      throw new ApiError(data.error || 'Request failed', response.status, data.details);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error.message || 'Network error', 0);
  }
}

async function tryRefreshToken() {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return false;
  
  try {
    const response = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    
    if (!response.ok) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.dispatchEvent(new Event('auth:logout'));
      return false;
    }
    
    const data = await response.json();
    localStorage.setItem('accessToken', data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

// ─── API Methods ──────────────────────────────────────────────

export const authApi = {
  register: (data) => request('/auth/register', { method: 'POST', body: data }),
  login: (data) => request('/auth/login', { method: 'POST', body: data }),
  logout: () => request('/auth/logout', { method: 'POST', body: { refreshToken: localStorage.getItem('refreshToken') } }),
  me: () => request('/auth/me'),
  updateProfile: (data) => request('/auth/me', { method: 'PUT', body: data }),
};

export const reportsApi = {
  list: (params = {}) => request(`/reports?${new URLSearchParams(params)}`),
  myReports: () => request('/reports/my-reports'),
  getById: (id) => request(`/reports/${id}`),
  track: (token) => request(`/reports/track/${token}`),
  create: (data) => request('/reports', { method: 'POST', body: data }),
  updateStatus: (id, data) => request(`/reports/${id}/status`, { method: 'PUT', body: data }),
  assign: (id, officerId) => request(`/reports/${id}/assign`, { method: 'PUT', body: { officerId } }),
  uploadMedia: (id, formData) => request(`/reports/${id}/media`, { method: 'POST', body: formData }),
  exportCsv: (params = {}) => `${BASE_URL}/reports/export/csv?${new URLSearchParams(params)}&token=${localStorage.getItem('accessToken')}`,
};

export const dashboardApi = {
  stats: (params = {}) => request(`/dashboard/stats?${new URLSearchParams(params)}`),
  byCategory: (params = {}) => request(`/dashboard/by-category?${new URLSearchParams(params)}`),
  overTime: (params = {}) => request(`/dashboard/over-time?${new URLSearchParams(params)}`),
  byZone: (params = {}) => request(`/dashboard/by-zone?${new URLSearchParams(params)}`),
  feed: (params = {}) => request(`/dashboard/feed?${new URLSearchParams(params)}`),
};

export const mapApi = {
  incidents: (params = {}) => request(`/map/incidents?${new URLSearchParams(params)}`),
  heatmap: (params = {}) => request(`/map/heatmap?${new URLSearchParams(params)}`),
  zones: (params = {}) => request(`/map/zones?${new URLSearchParams(params)}`),
  clusters: (params = {}) => request(`/map/clusters?${new URLSearchParams(params)}`),
};

export const predictionsApi = {
  predict: (data) => request('/predictions/predict', { method: 'POST', body: data }),
  hotspots: (params = {}) => request(`/predictions/hotspots?${new URLSearchParams(params)}`),
  history: (zoneId) => request(`/predictions/history/${zoneId}`),
};

export const adminApi = {
  users: (params = {}) => request(`/admin/users?${new URLSearchParams(params)}`),
  getUser: (id) => request(`/admin/users/${id}`),
  updateRole: (id, role) => request(`/admin/users/${id}/role`, { method: 'PUT', body: { role } }),
  toggleActive: (id) => request(`/admin/users/${id}/toggle-active`, { method: 'PUT' }),
  deleteUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
  auditLogs: (params = {}) => request(`/admin/audit-logs?${new URLSearchParams(params)}`),
  systemInfo: () => request('/admin/system'),
  categories: () => request('/admin/categories'),
  createCategory: (data) => request('/admin/categories', { method: 'POST', body: data }),
  notifications: () => request('/admin/notifications'),
  markAllRead: () => request('/admin/notifications/read-all', { method: 'PUT' }),
};

export { ApiError };
export default { authApi, reportsApi, dashboardApi, mapApi, predictionsApi, adminApi };
