import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useKeycloak } from '../context/KeycloakProvider';
import { setUser } from '../store/slices/authSlice';

/**
 * Hook pour synchroniser Keycloak avec Redux auth state
 * À utiliser dans App.jsx ou Layout
 */
export const useKeycloakAuth = () => {
  const dispatch = useDispatch();
  const { initialized, authenticated, user: keycloakUser, token, logout, updateToken } = useKeycloak();

  // Sync Keycloak state to Redux when initialized
  useEffect(() => {
    if (!initialized) return;

    // Only dispatch when authenticated - never auto-logout (causes loop)
    if (authenticated && keycloakUser) {
      dispatch(setUser({ 
        user: keycloakUser, 
        token,
        isAuthenticated: true 
      }));
    }
  }, [initialized, authenticated, keycloakUser, token, dispatch]);

  // Helper to get valid token (auto-refresh if needed)
  const getValidToken = async () => {
    if (updateToken) {
      return await updateToken(30);
    }
    return token;
  };

  return {
    initialized,
    isAuthenticated: authenticated,  // Keycloak is source of truth
    user: keycloakUser,
    token,
    logout,
    getValidToken,
  };
};

export default useKeycloakAuth;
