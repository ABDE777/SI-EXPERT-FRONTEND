// Redux store exports
export { store, default } from './store';

// Slices exports
export { default as authReducer } from './slices/authSlice';
export { default as notificationReducer } from './slices/notificationSlice';
export { default as themeReducer } from './slices/themeSlice';

// Actions exports
export {
  loginUser,
  logout,
  clearError,
  selectUser,
  selectIsAuthenticated,
  selectAuthLoading,
  selectAuthError,
} from './slices/authSlice';

export {
  fetchNotifications,
  fetchUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  addNotification,
  markAsReadSuccess,
  markAllAsReadSuccess,
  setStompClient,
  clearNotifications,
  selectNotifications,
  selectUnreadCount,
  selectNotificationsLoading,
  selectNotificationsError,
  selectStompClient,
} from './slices/notificationSlice';

export {
  toggleTheme,
  setTheme,
  selectTheme,
} from './slices/themeSlice';
