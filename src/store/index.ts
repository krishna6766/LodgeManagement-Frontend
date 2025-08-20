import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import roomSlice from './slices/roomSlice';
import guestSlice from './slices/guestSlice';
import bookingSlice from './slices/bookingSlice';
import dashboardSlice from './slices/dashboardSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    rooms: roomSlice,
    guests: guestSlice,
    bookings: bookingSlice,
    dashboard: dashboardSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
