import Keycloak from 'keycloak-js';

// Configuration Keycloak pour le frontend
export const keycloakConfig = {
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8180',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'si-expert',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'si-expert-frontend',
};

// Global keycloak instance
export const keycloak = new Keycloak(keycloakConfig);


// Endpoints Keycloak
export const KEYCLOAK_ENDPOINTS = {
  token: `${keycloakConfig.url}/realms/${keycloakConfig.realm}/protocol/openid-connect/token`,
  auth: `${keycloakConfig.url}/realms/${keycloakConfig.realm}/protocol/openid-connect/auth`,
  logout: `${keycloakConfig.url}/realms/${keycloakConfig.realm}/protocol/openid-connect/logout`,
  userInfo: `${keycloakConfig.url}/realms/${keycloakConfig.realm}/protocol/openid-connect/userinfo`,
};

export default keycloakConfig;
