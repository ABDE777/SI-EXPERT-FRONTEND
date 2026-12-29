export default function ProtectedRoute({ children }) {
  return children;
}

export const hasPermission = () => true;

export const PagePermissions = {
  DASHBOARD: [],
  MISSIONS: [],
  NOTES: ['expert', 'admin'],
  GARAGES: ['expert', 'gestionnaire', 'admin'],
  USERS: ['admin'],
  NOTIFICATIONS: [],
};
