import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Keycloak from 'keycloak-js';
import { keycloakConfig } from '../config/keycloak';

const KeycloakContext = createContext(null);

export const useKeycloak = () => {
  const context = useContext(KeycloakContext);
  if (!context) {
    throw new Error('useKeycloak must be used within KeycloakProvider');
  }
  return context;
};

export const KeycloakProvider = ({ children }) => {
  const [keycloak, setKeycloak] = useState(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const initKeycloak = async () => {
      try {
        const kc = new Keycloak(keycloakConfig);
        
        const auth = await kc.init({
          onLoad: 'check-sso',
          silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
          pkceMethod: 'S256',
          checkLoginIframe: false,
        });

        setKeycloak(kc);
        setAuthenticated(auth);
        setInitialized(true);

        if (auth) {
          setToken(kc.token);
          const userInfo = {
            id: kc.tokenParsed?.sub,
            email: kc.tokenParsed?.email,
            nom: kc.tokenParsed?.family_name || kc.tokenParsed?.lastName,
            prenom: kc.tokenParsed?.given_name || kc.tokenParsed?.firstName,
            username: kc.tokenParsed?.preferred_username,
            roles: kc.tokenParsed?.realm_access?.roles || [],
          };
          setUser(userInfo);
          localStorage.setItem('token', kc.token);
          localStorage.setItem('user', JSON.stringify(userInfo));
        }

        // Refresh token before expiry
        kc.onTokenExpired = () => {
          kc.updateToken(30).then((refreshed) => {
            if (refreshed) {
              setToken(kc.token);
              localStorage.setItem('token', kc.token);
            }
          });
        };

      } catch (error) {
        console.error('Keycloak init error:', error);
        setInitialized(true);
      }
    };

    initKeycloak();
  }, []);

  const login = useCallback(() => {
    if (keycloak) {
      keycloak.login();
    }
  }, [keycloak]);

  const logout = useCallback(() => {
    if (keycloak) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      keycloak.logout({ redirectUri: window.location.origin });
    }
  }, [keycloak]);

  const updateToken = useCallback(async (minValidity = 30) => {
    if (keycloak) {
      try {
        const refreshed = await keycloak.updateToken(minValidity);
        if (refreshed) {
          setToken(keycloak.token);
          localStorage.setItem('token', keycloak.token);
        }
        return keycloak.token;
      } catch (error) {
        console.error('Token refresh failed:', error);
        logout();
        return null;
      }
    }
    return null;
  }, [keycloak, logout]);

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
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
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
