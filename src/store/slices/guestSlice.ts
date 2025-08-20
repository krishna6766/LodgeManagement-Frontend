import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { guestsAPI } from '../../services/api';

export interface Guest {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  idType: 'passport' | 'driving_license' | 'national_id' | 'Aadhar' | 'other';
  idNumber: string;
  dateOfBirth?: string;
  nationality?: string;
  emergencyContact?: {
    name?: string;
    phone?: string;
    relationship?: string;
  };
  preferences?: {
    roomType?: string;
    specialRequests?: string;
    dietaryRestrictions?: string;
  };
  vipStatus: boolean;
  blacklisted: boolean;
  blacklistReason?: string;
  totalStays: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
}

interface GuestState {
  guests: Guest[];
  currentGuest: Guest | null;
  loading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
  total: number;
}

const initialState: GuestState = {
  guests: [],
  currentGuest: null,
  loading: false,
  error: null,
  totalPages: 0,
  currentPage: 1,
  total: 0,
};

// Async thunks
export const fetchGuests = createAsyncThunk(
  'guests/fetchGuests',
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const response = await guestsAPI.getGuests(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch guests');
    }
  }
);

export const fetchGuest = createAsyncThunk(
  'guests/fetchGuest',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await guestsAPI.getGuest(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch guest');
    }
  }
);

export const createGuest = createAsyncThunk(
  'guests/createGuest',
  async (guestData: any, { rejectWithValue }) => {
    try {
      const response = await guestsAPI.createGuest(guestData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create guest');
    }
  }
);

export const updateGuest = createAsyncThunk(
  'guests/updateGuest',
  async ({ id, guestData }: { id: string; guestData: any }, { rejectWithValue }) => {
    try {
      const response = await guestsAPI.updateGuest(id, guestData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update guest');
    }
  }
);

export const toggleVipStatus = createAsyncThunk(
  'guests/toggleVipStatus',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await guestsAPI.toggleVipStatus(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle VIP status');
    }
  }
);

export const toggleBlacklist = createAsyncThunk(
  'guests/toggleBlacklist',
  async ({ id, reason }: { id: string; reason?: string }, { rejectWithValue }) => {
    try {
      const response = await guestsAPI.toggleBlacklist(id, reason);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle blacklist');
    }
  }
);

export const deleteGuest = createAsyncThunk(
  'guests/deleteGuest',
  async (id: string, { rejectWithValue }) => {
    try {
      await guestsAPI.deleteGuest(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete guest');
    }
  }
);

const guestSlice = createSlice({
  name: 'guests',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentGuest: (state) => {
      state.currentGuest = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch guests
      .addCase(fetchGuests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGuests.fulfilled, (state, action) => {
        state.loading = false;
        state.guests = action.payload.guests;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
        state.total = action.payload.total;
        state.error = null;
      })
      .addCase(fetchGuests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch guest
      .addCase(fetchGuest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGuest.fulfilled, (state, action) => {
        state.loading = false;
        state.currentGuest = action.payload.guest;
        state.error = null;
      })
      .addCase(fetchGuest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create guest
      .addCase(createGuest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createGuest.fulfilled, (state, action) => {
        state.loading = false;
        state.guests.unshift(action.payload.guest);
        state.error = null;
      })
      .addCase(createGuest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update guest
      .addCase(updateGuest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateGuest.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.guests.findIndex(guest => guest._id === action.payload.guest._id);
        if (index !== -1) {
          state.guests[index] = action.payload.guest;
        }
        if (state.currentGuest?._id === action.payload.guest._id) {
          state.currentGuest = action.payload.guest;
        }
        state.error = null;
      })
      .addCase(updateGuest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Toggle VIP status
      .addCase(toggleVipStatus.fulfilled, (state, action) => {
        const index = state.guests.findIndex(guest => guest._id === action.payload.guest._id);
        if (index !== -1) {
          state.guests[index] = action.payload.guest;
        }
        if (state.currentGuest?._id === action.payload.guest._id) {
          state.currentGuest = action.payload.guest;
        }
      })
      // Toggle blacklist
      .addCase(toggleBlacklist.fulfilled, (state, action) => {
        const index = state.guests.findIndex(guest => guest._id === action.payload.guest._id);
        if (index !== -1) {
          state.guests[index] = action.payload.guest;
        }
        if (state.currentGuest?._id === action.payload.guest._id) {
          state.currentGuest = action.payload.guest;
        }
      })
      // Delete guest
      .addCase(deleteGuest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteGuest.fulfilled, (state, action) => {
        state.loading = false;
        state.guests = state.guests.filter(guest => guest._id !== action.payload);
        if (state.currentGuest?._id === action.payload) {
          state.currentGuest = null;
        }
        state.error = null;
      })
      .addCase(deleteGuest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentGuest } = guestSlice.actions;
export default guestSlice.reducer;
