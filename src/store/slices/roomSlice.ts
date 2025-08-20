import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { roomsAPI } from '../../services/api';

export interface Room {
  _id: string;
  roomNumber: string;
  roomType: 'single' | 'double' | 'suite' | 'deluxe' | 'family' | 'presidential';
  floor: number;
  capacity: number;
  basePrice: number;
  amenities: string[];
  description?: string;
  images: string[];
  status: 'available' | 'occupied' | 'maintenance' | 'cleaning' | 'out-of-order';
  isActive: boolean;
  lastCleaned?: string;
  maintenanceNotes?: string;
  createdAt: string;
  updatedAt: string;
}

interface RoomState {
  rooms: Room[];
  currentRoom: Room | null;
  loading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
  total: number;
}

const initialState: RoomState = {
  rooms: [],
  currentRoom: null,
  loading: false,
  error: null,
  totalPages: 0,
  currentPage: 1,
  total: 0,
};

// Async thunks
export const fetchRooms = createAsyncThunk(
  'rooms/fetchRooms',
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const response = await roomsAPI.getRooms(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch rooms');
    }
  }
);

export const fetchRoom = createAsyncThunk(
  'rooms/fetchRoom',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await roomsAPI.getRoom(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch room');
    }
  }
);

export const createRoom = createAsyncThunk(
  'rooms/createRoom',
  async (roomData: any, { rejectWithValue }) => {
    try {
      const response = await roomsAPI.createRoom(roomData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create room');
    }
  }
);

export const updateRoom = createAsyncThunk(
  'rooms/updateRoom',
  async ({ id, roomData }: { id: string; roomData: any }, { rejectWithValue }) => {
    try {
      const response = await roomsAPI.updateRoom(id, roomData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update room');
    }
  }
);

export const updateRoomStatus = createAsyncThunk(
  'rooms/updateRoomStatus',
  async ({ id, status, maintenanceNotes }: { id: string; status: string; maintenanceNotes?: string }, { rejectWithValue }) => {
    try {
      const response = await roomsAPI.updateRoomStatus(id, status, maintenanceNotes);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update room status');
    }
  }
);

export const deleteRoom = createAsyncThunk(
  'rooms/deleteRoom',
  async (id: string, { rejectWithValue }) => {
    try {
      await roomsAPI.deleteRoom(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete room');
    }
  }
);

const roomSlice = createSlice({
  name: 'rooms',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentRoom: (state) => {
      state.currentRoom = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch rooms
      .addCase(fetchRooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload.rooms;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
        state.total = action.payload.total;
        state.error = null;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch room
      .addCase(fetchRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.currentRoom = action.payload;
        state.error = null;
      })
      .addCase(fetchRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create room
      .addCase(createRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms.unshift(action.payload.room);
        state.error = null;
      })
      .addCase(createRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update room
      .addCase(updateRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRoom.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.rooms.findIndex(room => room._id === action.payload.room._id);
        if (index !== -1) {
          state.rooms[index] = action.payload.room;
        }
        if (state.currentRoom?._id === action.payload.room._id) {
          state.currentRoom = action.payload.room;
        }
        state.error = null;
      })
      .addCase(updateRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update room status
      .addCase(updateRoomStatus.fulfilled, (state, action) => {
        const index = state.rooms.findIndex(room => room._id === action.payload.room._id);
        if (index !== -1) {
          state.rooms[index] = action.payload.room;
        }
        if (state.currentRoom?._id === action.payload.room._id) {
          state.currentRoom = action.payload.room;
        }
      })
      // Delete room
      .addCase(deleteRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = state.rooms.filter(room => room._id !== action.payload);
        if (state.currentRoom?._id === action.payload) {
          state.currentRoom = null;
        }
        state.error = null;
      })
      .addCase(deleteRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentRoom } = roomSlice.actions;
export default roomSlice.reducer;
