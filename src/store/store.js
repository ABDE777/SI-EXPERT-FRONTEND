import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import notificationReducer from './slices/notificationSlice';
import themeReducer from './slices/themeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    notifications: notificationReducer,
    theme: themeReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignorer les warnings pour les objets non-sérialisables comme le StompClient
        ignoredActions: ['notifications/setStompClient'],
        ignoredPaths: ['notifications.stompClient'],
      },
    }),
});

export default store;
