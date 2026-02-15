/**
 * =============================================================================
 * API Service - Axios Configuration & API Calls
 * =============================================================================
 */

import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// =============================================================================
// AUTH API
// =============================================================================
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data)
};

// =============================================================================
// PREDICTION API
// =============================================================================
export const predictAPI = {
  obesity: (data) => api.post('/predict/obesity', data),
  diabetes: (data) => api.post('/predict/diabetes', data),
  heart: (data) => api.post('/predict/heart', data),
  combined: (data) => api.post('/predict/combined', data),
  getHistory: (params) => api.get('/predict/history', { params })
};

// =============================================================================
// CALORIE API
// =============================================================================
export const calorieAPI = {
  calculate: (data) => api.post('/calories/calculate', data),
  getByGoal: (data) => api.post('/calories/goals', data),
  getMacros: (data) => api.post('/calories/macros', data)
};

// =============================================================================
// WATER API
// =============================================================================
export const waterAPI = {
  calculate: (data) => api.post('/water/calculate', data),
  getToday: () => api.get('/water/today'),
  addEntry: (data) => api.post('/water/add', data),
  getHistory: (params) => api.get('/water/history', { params }),
  getWeeklySummary: () => api.get('/water/weekly-summary'),
  setGoal: (data) => api.put('/water/goal', data)
};

// =============================================================================
// PROGRESS API
// =============================================================================
export const progressAPI = {
  getCurrentWeek: () => api.get('/progress/current'),
  getWeek: (year, weekNumber) => api.get(`/progress/week/${year}/${weekNumber}`),
  getRecentWeeks: (weeks = 4) => api.get(`/progress/recent/${weeks}`),
  addDailyEntry: (data) => api.post('/progress/daily', data),
  updateDailyEntry: (date, data) => api.put(`/progress/daily/${date}`, data),
  setGoals: (data) => api.put('/progress/goals', data),
  getGraphData: (metric, params) => api.get(`/progress/graph/${metric}`, { params }),
  getInsights: () => api.get('/progress/insights')
};

// =============================================================================
// PDF API
// =============================================================================
export const pdfAPI = {
  generate: (data) => api.post('/pdf/generate', data),
  download: (reportId) => api.get(`/pdf/download/${reportId}`, { responseType: 'blob' }),
  getReports: () => api.get('/pdf/reports')
};

// =============================================================================
// HEALTH RECORDS API
// =============================================================================
export const healthAPI = {
  getAll: (params) => api.get('/health', { params }),
  getLatest: () => api.get('/health/latest'),
  getById: (id) => api.get(`/health/${id}`),
  create: (data) => api.post('/health', data),
  update: (id, data) => api.put(`/health/${id}`, data),
  delete: (id) => api.delete(`/health/${id}`),
  getSummary: () => api.get('/health/summary/overview')
};

export default api;
