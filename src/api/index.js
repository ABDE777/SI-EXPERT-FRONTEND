import axios from 'axios';
import { keycloak } from '../config/keycloak';

// Local development API URL with version
const API_BASE = 'http://localhost:8081/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attacher le token JWT à chaque requête
api.interceptors.request.use(async (config) => {
  // Check and refresh token before request if Keycloak is instantiated and authenticated
  if (keycloak && keycloak.authenticated) {
    try {
      const refreshed = await keycloak.updateToken(30);
      if (refreshed) {
        localStorage.setItem('token', keycloak.token);
      }
    } catch (error) {
      console.warn('[API] Failed to refresh token before request', error);
      // Token refresh failed (e.g., refresh token expired), but we'll still proceed
      // to let the 401 response interceptor handle the actual logout and redirect.
    }
  }

  const token = keycloak?.token || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('[API] Adding token to request:', config.url, 'Token exists:', !!token);
  } else {
    console.warn('[API] No token found for request:', config.url);
  }
  // Ensure JSON content type for non-multipart requests
  if (!config.headers['Content-Type'] && config.data && !(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Gérer les réponses et erreurs 401 globalement
api.interceptors.response.use(
  (response) => {
    // Si la réponse a la structure ApiResponse, on renvoie directement le corps
    if (
      response.data &&
      typeof response.data === 'object' &&
      'success' in response.data
    ) {
      return response.data;
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Clear stored auth data but DON'T redirect - let KeycloakProvider handle it
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Set flag to prevent LoginPage from redirecting back to dashboard
      sessionStorage.setItem('lastLogout', Date.now().toString());
      console.log('[API] 401 received - auth cleared, KeycloakProvider will handle redirect');
      // Dispatch event for KeycloakProvider to handle
      window.dispatchEvent(new Event('unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;

// --- Auth ---
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
};

// --- Missions ---
export const missionsAPI = {
  getAll: (fields) => api.get('missions', { params: fields ? { fields } : {} }),
  getNouvelles: () => api.get('missions/dashboard/nouvelles'),
  getNonCloturees: () => api.get('missions/dashboard/non-cloturees'),
  getRefusees: () => api.get('missions/dashboard/refusees'),
  getEnCarence: () => api.get('missions/dashboard/en-carence'),
  getMissions: (statut) => api.get('missions', { params: { statut } }),
  getMission: (id, fields) => api.get(`missions/${id}`, { params: fields ? { fields } : {} }),
  rechercher: (params) => api.get('missions', { params }),
  create: (data) => api.post('missions', data),
  accepter: (id, signaler = false) => api.post(`missions/${id}/accepter`, { signaler }),
  refuser: (id, motif) => api.post(`missions/${id}/refuser`, { motif }),
  affecter: (id, expertId) =>
    api.post(`missions/${id}/affecter`, { expertId }),
  reassign: (id, data) =>
    api.post(`missions/${id}/reassign`, data),
  annuler: (id) => api.post(`missions/${id}/annuler`),
  relancer: (id) => api.post(`missions/${id}/relancer`),
};

export const timelineAPI = {
  getTimelines: (missionId) => api.get(`/missions/${missionId}/timelines`),
  getByMission: (missionId) => api.get(`/missions/${missionId}/timelines`),
  init: (missionId) => api.post(`/missions/${missionId}/timelines/init`),
};

// --- Photos ---
export const photosAPI = {
  getPhotos: (missionId) => api.get(`/missions/${missionId}/photos`),
  upload: (missionId, formData) =>
    api.post(`/missions/${missionId}/photos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// --- Devis ---
export const devisAPI = {
  getDevis: (missionId) => api.get(`/missions/${missionId}/devis`),
  createDevis: (missionId, data) =>
    api.post(`/missions/${missionId}/devis`, data),
  createDevisWithFile: (missionId, formData) =>
    api.post(`/missions/${missionId}/devis/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  accorder: (missionId, devisId, data) =>
    api.post(`/missions/${missionId}/devis/${devisId}/accorder`, data || {}),
};

// --- Garages ---
export const garagesAPI = {
  search: (q) => api.get('/garages/search', { params: { q } }),
  getAll: (actifsOnly = false) =>
    api.get('/garages', { params: { actifsOnly } }),
  getById: (id) => api.get(`/garages/${id}`),
  create: (data) => api.post('/garages', data),
  update: (id, data) => api.put(`/garages/${id}`, data),
  delete: (id) => api.delete(`/garages/${id}`),
};

// --- Notifications ---
export const notificationsAPI = {
  getAll: () => api.get('notifications'),
  getUnreadCount: () => api.get('notifications/unread-count'),
  markAsRead: (id) => api.post(`notifications/${id}/read`),
  markAllAsRead: () => api.post('notifications/read-all'),
  getPreferences: () => api.get('notifications/preferences'),
  updatePreferences: (data) => api.put('notifications/preferences', data),
};

// --- Factures Réparation ---
export const facturesReparationAPI = {
  getAll: () => api.get('/factures-reparation'),
  getByMission: (missionId) => api.get(`/missions/${missionId}/factures-reparation`),
  create: (missionId, formData) => api.post(`/missions/${missionId}/factures-reparation`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  download: (missionId, id) => api.get(`/missions/${missionId}/factures-reparation/${id}/download`, {
    responseType: 'blob'
  }),
  delete: (missionId, id) => api.delete(`/missions/${missionId}/factures-reparation/${id}`),
  // Approval workflow
  approuver: (missionId, factureId, data) => api.post(`/missions/${missionId}/factures-reparation/${factureId}/approuver`, data),
  rejeter: (missionId, factureId, data) => api.post(`/missions/${missionId}/factures-reparation/${factureId}/rejeter`, data),
};

// --- Dev / Tools ---
export const devAPI = {
  crypto: {
    generate: (password, rounds = 12) =>
      api.post('/dev/crypto/generate', { password, rounds }),
    verify: (password, hash) =>
      api.post('/dev/crypto/verify', { password, hash }),
  },
};

// --- Notes Honoraires ---
export const notesAPI = {
  getMesNotes: () => api.get('/dashboard/notes-honoraires'),
  getByMission: (missionId) =>
    api.get(`/missions/${missionId}/notes-honoraires`),
  create: (missionId, data) =>
    api.post(`/missions/${missionId}/notes-honoraires`, data),
  delete: (missionId, noteId) =>
    api.delete(`/missions/${missionId}/notes-honoraires/${noteId}`),
  deleteById: (noteId) =>
    api.delete(`/notes-honoraires/${noteId}`),
};

// --- Frais ---
export const fraisAPI = {
  getFrais: (noteId) => api.get(`/notes-honoraires/${noteId}/frais`),
  create: (noteId, data) => api.post(`/notes-honoraires/${noteId}/frais`, data),
  update: (noteId, id, data) =>
    api.put(`/notes-honoraires/${noteId}/frais/${id}`, data),
  delete: (noteId, id) => api.delete(`/notes-honoraires/${noteId}/frais/${id}`),
};

// --- Rapports ---
export const rapportsAPI = {
  getRapports: (missionId) => api.get(`/missions/${missionId}/rapports`),
  getRapport: (missionId, id) =>
    api.get(`/missions/${missionId}/rapports/${id}`),
  create: (missionId, formData) =>
    api.post(`/missions/${missionId}/rapports`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  generate: (missionId, options) => api.post(`/missions/${missionId}/rapports/generate`, options),
  preview: (missionId, type) => api.get(`/missions/${missionId}/rapports/preview/${type}`),
  download: (missionId, id) =>
    api.get(`/missions/${missionId}/rapports/${id}/download`, {
      responseType: 'blob',
    }),
  delete: (missionId, id) =>
    api.delete(`/missions/${missionId}/rapports/${id}`),
};

// --- Expertise Workflows ---
export const expertiseAvantAPI = {
  getExpertise: (missionId) =>
    api.get(`/missions/${missionId}/expertise-avant`),
  createOrUpdate: (missionId, data) =>
    api.post(`/missions/${missionId}/expertise-avant`, data),
  uploadCarnetEntretien: (missionId, formData) =>
    api.post(`/missions/${missionId}/expertise-avant/carnet-entretien`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  calculerVVADE: (missionId, data) =>
    api.post(`/missions/${missionId}/expertise-avant/calculer-vvade`, data),
  calculerVVADEArgus: (missionId, data) =>
    api.post(`/missions/${missionId}/expertise-avant/calculer-vvade-argus`, data),
};

export const expertiseContradictoireAPI = {
  getExpertise: (missionId) =>
    api.get(`/missions/${missionId}/expertise-contradictoire`),
  createOrUpdate: (missionId, data) =>
    api.post(`/missions/${missionId}/expertise-contradictoire`, data),
  initier: (missionId, expertAdverse) =>
    api.post(`/missions/${missionId}/expertise-contradictoire/initier`, {
      expertAdverse,
    }),
  designer: (missionId, expertAdverse) =>
    api.post(`/missions/${missionId}/expertise-contradictoire/designer`, {
      expertAdverse,
    }),
  completer: (missionId, data) =>
    api.post(`/missions/${missionId}/expertise-contradictoire/completer`, data),
};

export const arbitrageAPI = {
  getArbitrage: (missionId) => api.get(`/missions/${missionId}/arbitrage`),
  initier: (missionId) => api.post(`/missions/${missionId}/arbitrage/initier`),
  designer: (missionId, expertArbitre) =>
    api.post(`/missions/${missionId}/arbitrage/designer`, { expertArbitre }),
  completer: (missionId, data) =>
    api.post(`/missions/${missionId}/arbitrage/completer`, data),
};

// --- Documents ---
export const documentsAPI = {
  getDocuments: (missionId) => api.get(`/missions/${missionId}/documents`),
  getByCategorie: (missionId, categorie) =>
    api.get(`/missions/${missionId}/documents/categorie/${categorie}`),
  upload: (missionId, formData) =>
    api.post(`/missions/${missionId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  download: (missionId, id) =>
    api.get(`/missions/${missionId}/documents/${id}/download`, {
      responseType: 'blob',
    }),
  delete: (missionId, id) =>
    api.delete(`/missions/${missionId}/documents/${id}`),
};

// --- Users ---
export const usersAPI = {
  getAll: (fields) => api.get('users', { params: fields ? { fields } : {} }),
  getExperts: (fields) => api.get('users/experts', { params: fields ? { fields } : {} }),
  getStats: () => api.get('users/stats'),
  getById: (id, fields) => api.get(`users/${id}`, { params: fields ? { fields } : {} }),
  create: (data) => api.post('users', data),
  update: (id, data) => api.put(`users/${id}`, data),
  delete: (id) => api.delete(`users/${id}`),
  toggleActif: (id, actif) => api.patch(`users/${id}/actif`, { actif }),
  syncKeycloak: () => api.post('users/sync-keycloak'),
};


