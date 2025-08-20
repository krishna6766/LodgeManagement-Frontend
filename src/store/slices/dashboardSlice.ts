import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { dashboardAPI } from '../../services/api';

export interface DashboardStats {
  rooms: {
    total: number;
    available: number;
    occupied: number;
    maintenance: number;
    occupancyRate: string;
  };
  bookings: {
    total: number;
    todayCheckIns: number;
    todayCheckOuts: number;
    pending: number;
  };
  guests: {
    total: number;
    vip: number;
    blacklisted: number;
  };
  revenue: {
    monthly: number;
    paid: number;
    pending: number;
  };
}

export interface Activity {
  id: string;
  type: string;
  action: string;
  description: string;
  user: string;
  timestamp: string;
  status: string;
}

export interface OccupancyData {
  date: string;
  occupied: number;
  total: number;
  rate: string;
}

export interface RevenueData {
  month: string;
  revenue: number;
  bookings: number;
}

interface DashboardState {
  stats: DashboardStats | null;
  activities: Activity[];
  occupancyChart: OccupancyData[];
  revenueChart: RevenueData[];
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  stats: null,
  activities: [],
  occupancyChart: [],
  revenueChart: [],
  loading: false,
  error: null,
};

// Async thunks
export const fetchDashboardStats = createAsyncThunk(
  'dashboard/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await dashboardAPI.getStats();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard stats');
    }
  }
);

export const fetchRecentActivities = createAsyncThunk(
  'dashboard/fetchRecentActivities',
  async (_, { rejectWithValue }) => {
    try {
      const response = await dashboardAPI.getRecentActivities();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch recent activities');
    }
  }
);

export const fetchOccupancyChart = createAsyncThunk(
  'dashboard/fetchOccupancyChart',
  async (days: number = 30, { rejectWithValue }) => {
    try {
      const response = await dashboardAPI.getOccupancyChart(days);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch occupancy chart');
    }
  }
);

export const fetchRevenueChart = createAsyncThunk(
  'dashboard/fetchRevenueChart',
  async (months: number = 6, { rejectWithValue }) => {
    try {
      const response = await dashboardAPI.getRevenueChart(months);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch revenue chart');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch stats
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
        state.error = null;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch activities
      .addCase(fetchRecentActivities.fulfilled, (state, action) => {
        state.activities = action.payload;
      })
      // Fetch occupancy chart
      .addCase(fetchOccupancyChart.fulfilled, (state, action) => {
        state.occupancyChart = action.payload;
      })
      // Fetch revenue chart
      .addCase(fetchRevenueChart.fulfilled, (state, action) => {
        state.revenueChart = action.payload;
      });
  },
});

export const { clearError } = dashboardSlice.actions;
export default dashboardSlice.reducer;
