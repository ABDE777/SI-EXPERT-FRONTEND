import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useKeycloak } from '../context/KeycloakProvider';
import { setUser, logout as logoutAction, selectIsAuthenticated, selectUser } from '../store/slices/authSlice';

/**
 * Hook pour synchroniser Keycloak avec Redux auth state
 * À utiliser dans App.jsx ou Layout
 */
export const useKeycloakAuth = () => {
  const dispatch = useDispatch();
  const { initialized, authenticated, user: keycloakUser, token, logout, updateToken } = useKeycloak();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const reduxUser = useSelector(selectUser);

  // Sync Keycloak state to Redux when initialized
  useEffect(() => {
    if (initialized) {
      if (authenticated && keycloakUser) {
        // User is authenticated in Keycloak, update Redux
        dispatch(setUser({ 
          user: keycloakUser, 
          token,
          isAuthenticated: true 
        }));
      } else if (!authenticated && isAuthenticated) {
        // User logged out from Keycloak, update Redux
        dispatch(logoutAction());
      }
    }
  }, [initialized, authenticated, keycloakUser, token, dispatch, isAuthenticated]);

  // Helper to get valid token (auto-refresh if needed)
  const getValidToken = async () => {
    if (updateToken) {
      return await updateToken(30);
    }
    return token;
  };

  return {
    initialized,
    isAuthenticated: authenticated || isAuthenticated,
    user: keycloakUser || reduxUser,
    token,
    logout,
    getValidToken,
  };
};

export default useKeycloakAuth;
