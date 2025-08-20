import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle errors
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

// Auth API
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  register: (userData: { name: string; email: string; password: string; role?: string; phone?: string }) =>
    api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (userData: { name?: string; phone?: string }) =>
    api.put('/auth/profile', userData),
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string, confirmPassword: string) =>
    api.post(`/auth/reset-password/${token}`, { password, confirmPassword }),
};

// Rooms API
export const roomsAPI = {
  getRooms: (params?: any) => api.get('/rooms', { params }),
  getRoom: (id: string) => api.get(`/rooms/${id}`),
  createRoom: (roomData: any) => api.post('/rooms', roomData),
  updateRoom: (id: string, roomData: any) => api.put(`/rooms/${id}`, roomData),
  updateRoomStatus: (id: string, status: string, maintenanceNotes?: string) =>
    api.put(`/rooms/${id}/status`, { status, maintenanceNotes }),
  deleteRoom: (id: string) => api.delete(`/rooms/${id}`),
};

// Guests API
export const guestsAPI = {
  getGuests: (params?: any) => api.get('/guests', { params }),
  getGuest: (id: string) => api.get(`/guests/${id}`),
  createGuest: (guestData: any) => api.post('/guests', guestData),
  updateGuest: (id: string, guestData: any) => api.put(`/guests/${id}`, guestData),
  toggleVipStatus: (id: string) => api.put(`/guests/${id}/vip`),
  toggleBlacklist: (id: string, reason?: string) =>
    api.put(`/guests/${id}/blacklist`, { reason }),
  deleteGuest: (id: string) => api.delete(`/guests/${id}`),
};

// Bookings API
export const bookingsAPI = {
  getBookings: (params?: any) => api.get('/bookings', { params }),
  getBooking: (id: string) => api.get(`/bookings/${id}`),
  createBooking: (bookingData: any) => api.post('/bookings', bookingData),
  checkIn: (id: string) => api.put(`/bookings/${id}/checkin`),
  checkOut: (id: string) => api.put(`/bookings/${id}/checkout`),
  cancelBooking: (id: string) => api.put(`/bookings/${id}/cancel`),
  checkAvailability: (roomId: string, checkInDate: string, checkOutDate: string) =>
    api.get(`/bookings/availability/${roomId}`, {
      params: { checkInDate, checkOutDate },
    }),
};

// Staff API
export const staffAPI = {
  getStaff: (params?: any) => api.get('/staff', { params }),
  getStaffMember: (id: string) => api.get(`/staff/${id}`),
  createStaff: (staffData: any) => api.post('/staff', staffData),
  updateStaff: (id: string, staffData: any) => api.put(`/staff/${id}`, staffData),
  toggleStaffStatus: (id: string) => api.put(`/staff/${id}/toggle-status`),
  resetPassword: (id: string, newPassword: string) =>
    api.put(`/staff/${id}/reset-password`, { newPassword }),
  deleteStaff: (id: string) => api.delete(`/staff/${id}`),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getRecentActivities: () => api.get('/dashboard/recent-activities'),
  getOccupancyChart: (days?: number) =>
    api.get('/dashboard/occupancy-chart', { params: { days } }),
  getRevenueChart: (months?: number) =>
    api.get('/dashboard/revenue-chart', { params: { months } }),
};

export default api;
