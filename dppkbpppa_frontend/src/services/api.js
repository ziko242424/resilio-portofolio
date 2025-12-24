import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Base URL - sesuaikan dengan IP komputer Anda jika testing di device
const BASE_URL = 'http://172.20.10.3:8000/api';

// Buat instance axios
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor untuk menambahkan token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor untuk handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired, logout user
      AsyncStorage.removeItem('userToken');
      AsyncStorage.removeItem('userData');
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  registerMasyarakat: (data) => api.post('/masyarakat/register', data),
  loginMasyarakat: (data) => api.post('/masyarakat/login', data),
  loginAdmin: (data) => api.post('/admin/login', data),
  logout: () => api.post('/logout'),
};

// Pengaduan API
export const pengaduanAPI = {
  create: (data) => api.post('/pengaduan', data),
  getMyPengaduan: () => api.get('/pengaduan/my'),
  getDetail: (id) => api.get(`/pengaduan/${id}`),
};

// Admin API
export const adminAPI = {
  getAllPengaduan: (status = '') => 
    api.get(`/admin/pengaduan${status ? `?status=${status}` : ''}`),
    updateStatus: (id, data) => {
      console.log('🚀 API CALL - updateStatus:', { id, data });
      return api.put(`/admin/pengaduan/${id}/status`, data);
    },
    updatePenanganan: (id, data) => {
      console.log('🚀 API CALL - updatePenanganan:', { id, data });
      return api.put(`/admin/pengaduan/${id}/penanganan`, data);
    },
  getStats: () => api.get('/admin/dashboard/stats'),
};

// Buat instance khusus untuk FormData
export const apiFormData = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'multipart/form-data',
    'Accept': 'application/json',
  },
});

apiFormData.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Tracking API
export const trackingAPI = {
  getByPengaduan: (pengaduanId) => api.get(`/tracking/${pengaduanId}`),
};

export default api;