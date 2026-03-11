import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Protected Route Component - Role-Based Access Control
 * 
 * Usage:
 * <ProtectedRoute requiredRoles={['ROLE_ADMIN']}>
 *   <YourComponent />
 * </ProtectedRoute>
 */
export default function ProtectedRoute({ children, requiredRoles = [] }) {
    const { isAuthenticated, user } = useAuth();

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
    NOTES: ['ROLE_EXPERT', 'ROLE_ADMIN'],
    GARAGES: ['ROLE_EXPERT', 'ROLE_GESTIONNAIRE', 'ROLE_ADMIN'],
    USERS: ['ROLE_ADMIN'],
    NOTIFICATIONS: [], // All authenticated users
};
