import { createContext, useContext, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setUser } from '../store/slices/authSlice';

const KeycloakContext = createContext(null);

export const useKeycloak = () => {
  const context = useContext(KeycloakContext);
  if (!context) throw new Error('useKeycloak must be used within KeycloakProvider');
  return context;
};

const demoUser = {
  id: 'demo-admin-id',
  dbId: 1,
  email: 'expert@si-expert.ma',
  nom: 'Mazgoura',
  prenom: 'Abdelmounim',
  username: 'abdelmounim',
  roles: ['admin', 'expert', 'gestionnaire'],
};

export const KeycloakProvider = ({ children }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    localStorage.setItem('token', 'demo-jwt-token');
    localStorage.setItem('user', JSON.stringify(demoUser));
    dispatch(setUser({ user: demoUser, token: 'demo-jwt-token', isAuthenticated: true }));
  }, [dispatch]);

  const value = {
    keycloak: null,
    authenticated: true,
    initialized: true,
    user: demoUser,
    token: 'demo-jwt-token',
    login: () => {},
    logout: () => {},
    updateToken: async () => 'demo-jwt-token',
  };

  return <KeycloakContext.Provider value={value}>{children}</KeycloakContext.Provider>;
};

export default KeycloakProvider;
