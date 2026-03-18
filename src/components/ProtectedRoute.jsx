import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectUser } from '../store/slices/authSlice';

/**
 * Protected Route Component - Role-Based Access Control
 * 
 * Usage:
 * <ProtectedRoute requiredRoles={['ROLE_ADMIN']}>
 *   <YourComponent />
 * </ProtectedRoute>
 */
export default function ProtectedRoute({ children, requiredRoles = [] }) {
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const user = useSelector(selectUser);

    // Check if user is authenticated
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Check if user has required role
    if (requiredRoles.length > 0 && !requiredRoles.includes(user?.role)) {
        // Redirect to 403 page or dashboard
        return <Navigate to="/403" replace />;
    }

    return children;
}

// Helper function to check permissions
export const hasPermission = (userRole, requiredRoles) => {
    if (!userRole) return false;
    if (requiredRoles.length === 0) return true;
    return requiredRoles.includes(userRole);
};

// Permission presets for different pages
export const PagePermissions = {
    DASHBOARD: [], // All authenticated users
    MISSIONS: [], // All authenticated users
    NOTES: ['expert', 'admin'],
    GARAGES: ['expert', 'gestionnaire', 'admin'],
    USERS: ['admin'],
    NOTIFICATIONS: [], // All authenticated users
};
