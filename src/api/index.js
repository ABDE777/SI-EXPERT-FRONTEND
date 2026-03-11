import axios from 'axios';

// Use environment variable for API base URL (defaults to localhost for development)
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attacher le token JWT à chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Gérer les erreurs 401 globalement
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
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
  getCorbeilles: () => api.get('/missions/dashboard/corbeilles'),
  getMissions: (statut) => api.get('/missions', { params: { statut } }),
  getMission: (id) => api.get(`/missions/${id}`),
  rechercher: (params) => api.get('/missions/recherche', { params }),
  accepter: (id) => api.post(`/missions/${id}/accepter`),
  refuser: (id, motif) => api.post(`/missions/${id}/refuser`, { motif }),
  assigner: (id, expertId) => api.post(`/missions/${id}/assigner`, { expertId }),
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
  createDevis: (missionId, data) => api.post(`/missions/${missionId}/devis`, data),
  accorder: (missionId, devisId) => api.post(`/missions/${missionId}/devis/${devisId}/accorder`),
};

// --- Garages ---
export const garagesAPI = {
  search: (q) => api.get('/garages/search', { params: { q } }),
  getAll: () => api.get('/garages'),
};

// --- Notifications ---
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.put(`/notifications/${id}/lire`),
  markAllRead: () => api.put('/notifications/lire-tout'),
};

// --- Notes Honoraires ---
export const notesAPI = {
  getMesNotes: () => api.get('/notes-honoraires'),
  create: (missionId) => api.post('/notes-honoraires', { missionId }),
};

// --- Frais ---
export const fraisAPI = {
  getFrais: (noteId) => api.get(`/notes-honoraires/${noteId}/frais`),
  create: (noteId, data) => api.post(`/notes-honoraires/${noteId}/frais`, data),
  update: (noteId, id, data) => api.put(`/notes-honoraires/${noteId}/frais/${id}`, data),
  delete: (noteId, id) => api.delete(`/notes-honoraires/${noteId}/frais/${id}`),
};

// --- Rapports ---
export const rapportsAPI = {
  getRapports: (missionId) => api.get(`/missions/${missionId}/rapports`),
  getRapport: (missionId, id) => api.get(`/missions/${missionId}/rapports/${id}`),
  create: (missionId, formData) =>
    api.post(`/missions/${missionId}/rapports`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  download: (missionId, id) =>
    api.get(`/missions/${missionId}/rapports/${id}/download`, {
      responseType: 'blob',
    }),
  delete: (missionId, id) => api.delete(`/missions/${missionId}/rapports/${id}`),
};

// --- Expertise Workflows ---
export const expertiseAvantAPI = {
  getExpertise: (missionId) => api.get(`/missions/${missionId}/expertise-avant`),
  createOrUpdate: (missionId, data) => api.post(`/missions/${missionId}/expertise-avant`, data),
};

export const expertiseContradictoireAPI = {
  getExpertise: (missionId) => api.get(`/missions/${missionId}/expertise-contradictoire`),
  initier: (missionId, expertAdverse) => api.post(`/missions/${missionId}/expertise-contradictoire/initier`, { expertAdverse }),
  designer: (missionId, expertAdverse) => api.post(`/missions/${missionId}/expertise-contradictoire/designer`, { expertAdverse }),
  completer: (missionId, data) => api.post(`/missions/${missionId}/expertise-contradictoire/completer`, data),
};

export const arbitrageAPI = {
  getArbitrage: (missionId) => api.get(`/missions/${missionId}/arbitrage`),
  initier: (missionId) => api.post(`/missions/${missionId}/arbitrage/initier`),
  designer: (missionId, expertArbitre) => api.post(`/missions/${missionId}/arbitrage/designer`, { expertArbitre }),
  completer: (missionId, data) => api.post(`/missions/${missionId}/arbitrage/completer`, data),
};

// --- Documents ---
export const documentsAPI = {
  getDocuments: (missionId) => api.get(`/missions/${missionId}/documents`),
  getByCategorie: (missionId, categorie) => api.get(`/missions/${missionId}/documents/categorie/${categorie}`),
  upload: (missionId, formData) =>
    api.post(`/missions/${missionId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  download: (missionId, id) =>
    api.get(`/missions/${missionId}/documents/${id}/download`, {
      responseType: 'blob',
    }),
  delete: (missionId, id) => api.delete(`/missions/${missionId}/documents/${id}`),
};
