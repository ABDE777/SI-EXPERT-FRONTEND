import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import { useDispatch } from 'react-redux';
import Keycloak from 'keycloak-js';
import { keycloakConfig } from '../config/keycloak';
import { setUser } from '../store/slices/authSlice';
import api from '../api';

const KeycloakContext = createContext(null);

export const useKeycloak = () => {
  const context = useContext(KeycloakContext);
  if (!context) {
    throw new Error('useKeycloak must be used within KeycloakProvider');
  }
  return context;
};

export const KeycloakProvider = ({ children }) => {
  const dispatch = useDispatch();

  const [keycloak, setKeycloak] = useState(null);
  const keycloakRef = useRef(null);

  const [authenticated, setAuthenticated] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [user, setUserState] = useState(null);
  const [token, setToken] = useState(null);

  const initStarted = useRef(false);

  useEffect(() => {
    if (initStarted.current) return;
    initStarted.current = true;

    const initKeycloak = async () => {
      try {
        const kc = new Keycloak(keycloakConfig);

        const auth = await kc.init({
          onLoad: 'check-sso',
          pkceMethod: 'S256',
          checkLoginIframe: false,
        });

        setKeycloak(kc);
        keycloakRef.current = kc;
        setAuthenticated(auth);
        setInitialized(true);

        if (auth) {
          setToken(kc.token);

          const roles = (kc.tokenParsed?.realm_access?.roles || [])
            .map(r => r.toLowerCase());

          const userInfo = {
            id: kc.tokenParsed?.sub,
            email: kc.tokenParsed?.email,
            nom: kc.tokenParsed?.family_name || '',
            prenom: kc.tokenParsed?.given_name || '',
            username: kc.tokenParsed?.preferred_username || '',
            roles,
          };

          setUserState(userInfo);

          // (dev only) store token - MUST BE BEFORE ANY SYNC/API CALL
          localStorage.setItem('token', kc.token);
          localStorage.setItem('user', JSON.stringify(userInfo));

          dispatch(
            setUser({
              user: userInfo,
              token: kc.token,
              isAuthenticated: true,
            })
          );

          // 🔄 SYNC USER WITH DATABASE
          // Use the central api instance to ensure consistent prefixing and headers
          try {
            const syncPayload = {
              keycloakId: kc.tokenParsed?.sub,
              email: kc.tokenParsed?.email,
              nom: kc.tokenParsed?.family_name || 'Expert',
              prenom: kc.tokenParsed?.given_name || 'SansNom',
              username: kc.tokenParsed?.preferred_username || '',
              roles: roles,
            };

            const response = await api.post('/auth/sync', syncPayload);
            
            if (response && response.success) {
              console.log('✅ User synced with database:', response.data);
              
              // Update user state with DB user ID
              if (response.data?.id) {
                const dbUserInfo = {
                  ...userInfo,
                  dbId: response.data.id,
                };
                setUserState(dbUserInfo);
                localStorage.setItem('user', JSON.stringify(dbUserInfo));
              }
            } else {
              console.warn('⚠️ Failed to sync user with database');
            }
          } catch (syncError) {
            console.error('❌ Error syncing user with database:', syncError);
          }

          // Clean URL after login
          if (window.location.hash.includes('state=')) {
            window.history.replaceState(
              {},
              document.title,
              window.location.pathname
            );
          }
        }

        // Auto refresh token
        kc.onTokenExpired = () => {
          kc.updateToken(30)
            .then((refreshed) => {
              if (refreshed) {
                setToken(kc.token);
                localStorage.setItem('token', kc.token);
              }
            })
            .catch(() => logout());
        };
      } catch (err) {
        console.error('[Keycloak] Init error:', err);
        setInitialized(true);
      }
    };

    initKeycloak();

    // Unauthorized handler
    const handleUnauthorized = () => {
      console.log('[Keycloak] Unauthorized → logout');

      if (keycloakRef.current) {
        sessionStorage.setItem('lastLogout', Date.now().toString());

        keycloakRef.current.logout({
          redirectUri: window.location.origin + '/login',
        });
      }
    };

    window.addEventListener('unauthorized', handleUnauthorized);

    return () => {
      window.removeEventListener('unauthorized', handleUnauthorized);
    };
  }, [dispatch]);

  const login = useCallback(() => {
    if (keycloak) {
      keycloak.login();
    }
  }, [keycloak]);

  const logout = useCallback(() => {
    if (keycloak) {
      sessionStorage.setItem('lastLogout', Date.now().toString());

      keycloak.logout({
        redirectUri: window.location.origin + '/login',
      });
    }
  }, [keycloak]);

  const updateToken = useCallback(
    async (minValidity = 30) => {
      if (!keycloak) return null;

      try {
        const refreshed = await keycloak.updateToken(minValidity);
        if (refreshed) {
          setToken(keycloak.token);
          localStorage.setItem('token', keycloak.token);
        }
        return keycloak.token;
      } catch (err) {
        logout();
        return null;
      }
    },
    [keycloak, logout]
  );

  const value = {
    keycloak,
    authenticated,
    initialized,
    user,
    token,
    login,
    logout,
    updateToken,
  };

  if (!initialized) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        Chargement de l'authentification...
      </div>
    );
  }

  return (
    <KeycloakContext.Provider value={value}>
      {children}
    </KeycloakContext.Provider>
  );
};

export default KeycloakProvider;