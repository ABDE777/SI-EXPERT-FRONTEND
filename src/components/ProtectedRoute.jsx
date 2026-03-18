import { Navigate, useLocation } from 'react-router-dom';
import { useKeycloak } from '../context/KeycloakProvider';

/**
 * Protected Route Component - Role-Based Access Control
 * Uses Keycloak as source of truth (not Redux)
 * Redirects to dashboard with limited access instead of /403 dead-end
 */
export default function ProtectedRoute({ children, requiredRoles = [] }) {
    const { initialized, authenticated, user } = useKeycloak();
    const location = useLocation();

    if (!initialized) {
        return <div>Loading...</div>;
    }

    if (!authenticated) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRoles.length > 0 && !user?.roles?.some(role => requiredRoles.includes(role))) {
        // Redirect to dashboard with a state flag indicating limited access
        // This shows users a functional dashboard instead of a dead-end 403 page
        return <Navigate to="/dashboard" state={{ limitedAccess: true, attemptedPath: location.pathname }} replace />;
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
