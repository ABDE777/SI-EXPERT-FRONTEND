import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import MissionDetailPage from '../../pages/MissionDetailPage';
import DashboardPage from '../../pages/DashboardPage';
import { AuthProvider } from '../../context/AuthContext';
import i18n from '../../i18n';

// Import API modules to test
import api from '../../api';
import * as missionsAPI from '../../api/missions';
import * as photosAPI from '../../api/photos';
import * as devisAPI from '../../api/devis';
import * as documentsAPI from '../../api/documents';
import * as expertiseAvantAPI from '../../api/expertiseAvant';
import * as expertiseContradictoireAPI from '../../api/expertiseContradictoire';
import * as arbitrageAPI from '../../api/arbitrage';
import * as timelineAPI from '../../api/timeline';
import * as usersAPI from '../../api/users';
import * as facturesReparationAPI from '../../api/facturesReparation';
import * as garagesAPI from '../../api/garages';
import * as rapportsAPI from '../../api/rapports';

// Mock all API modules
jest.mock('../../api', () => ({
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
  missionsAPI: {
    getMission: jest.fn(),
    accepter: jest.fn(),
    refuser: jest.fn(),
    affecter: jest.fn(),
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  photosAPI: {
    getPhotos: jest.fn(),
    upload: jest.fn(),
    download: jest.fn(),
    delete: jest.fn(),
  },
  devisAPI: {
    getDevis: jest.fn(),
    createDevis: jest.fn(),
    accorder: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  documentsAPI: {
    getDocuments: jest.fn(),
    upload: jest.fn(),
    download: jest.fn(),
    delete: jest.fn(),
  },
  expertiseAvantAPI: {
    getExpertise: jest.fn(),
    createOrUpdate: jest.fn(),
    uploadCarnetEntretien: jest.fn(),
    calculerVVADE: jest.fn(),
    calculerVVADEArgus: jest.fn(),
  },
  expertiseContradictoireAPI: {
    getExpertise: jest.fn(),
    createOrUpdate: jest.fn(),
    initier: jest.fn(),
    designer: jest.fn(),
  },
  arbitrageAPI: {
    getArbitrage: jest.fn(),
    createOrUpdate: jest.fn(),
  },
  timelineAPI: {
    getTimelines: jest.fn(),
    create: jest.fn(),
  },
  usersAPI: {
    getExperts: jest.fn(),
    getAll: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  facturesReparationAPI: {
    getByMission: jest.fn(),
    create: jest.fn(),
    approuver: jest.fn(),
    rejeter: jest.fn(),
    download: jest.fn(),
  },
  garagesAPI: {
    getAll: jest.fn(),
    search: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  rapportsAPI: {
    getRapports: jest.fn(),
    create: jest.fn(),
    download: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockMission = {
  id: '1',
  referenceSinistre: 'SIN-001',
  numeroMission: 'MIS-001',
  statut: 'ACCEPTEE',
  typeMission: 'EXPERTISE_AUTOMOBILE',
  nomAssure: 'John Doe',
  expertId: 'expert-1',
};

const mockUser = {
  id: 'expert-1',
  role: 'expert',
  name: 'Expert Test',
};

const renderWithProviders = (component) => {
  return render(
    <BrowserRouter>
      <AuthProvider value={{ user: mockUser }}>
        <I18nextProvider i18n={i18n}>
          {component}
        </I18nextProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('API Integrations Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default mock responses
    const mockedAPI = require('../../api');
    mockedAPI.missionsAPI.getMission.mockResolvedValue({ data: mockMission });
    mockedAPI.photosAPI.getPhotos.mockResolvedValue({ data: [] });
    mockedAPI.devisAPI.getDevis.mockResolvedValue({ data: [] });
    mockedAPI.documentsAPI.getDocuments.mockResolvedValue({ data: [] });
    mockedAPI.expertiseAvantAPI.getExpertise.mockResolvedValue({ data: null });
    mockedAPI.expertiseContradictoireAPI.getExpertise.mockResolvedValue({ data: null });
    mockedAPI.arbitrageAPI.getArbitrage.mockResolvedValue({ data: null });
    mockedAPI.timelineAPI.getTimelines.mockResolvedValue({ data: [] });
    mockedAPI.usersAPI.getExperts.mockResolvedValue({ data: [] });
    mockedAPI.facturesReparationAPI.getByMission.mockResolvedValue({ data: [] });
    mockedAPI.garagesAPI.getAll.mockResolvedValue({ data: [] });
    mockedAPI.rapportsAPI.getRapports.mockResolvedValue({ data: [] });
  });

  describe('API Base Configuration', () => {
    test('should have correct base URL configuration', () => {
      expect(api.defaults).toBeDefined();
    });

    test('should handle request interceptors', () => {
      // Test if request interceptors are configured
      expect(api.interceptors).toBeDefined();
      expect(api.interceptors.request).toBeDefined();
      expect(api.interceptors.response).toBeDefined();
    });

    test('should handle authentication headers', () => {
      // Test if auth headers are properly set
      const token = 'test-token';
      // This would typically be set by the auth context
      expect(api.defaults.headers).toBeDefined();
    });
  });

  describe('Missions API', () => {
    test('should get mission details', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.getMission.mockResolvedValue({ data: mockMission });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.missionsAPI.getMission).toHaveBeenCalledWith('1');
      });
    });

    test('should accept mission', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.accepter.mockResolvedValue({ 
        data: { ...mockMission, statut: 'ACCEPTEE' } 
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const acceptButton = screen.getByText(/Accepter/i);
        fireEvent.click(acceptButton);
      });
      
      await waitFor(() => {
        expect(mockedAPI.missionsAPI.accepter).toHaveBeenCalledWith('1', false);
      });
    });

    test('should refuse mission', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.refuser.mockResolvedValue({ 
        data: { ...mockMission, statut: 'REFUSEE' } 
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const refuseButton = screen.getByText(/Refuser/i);
        fireEvent.click(refuseButton);
      });
      
      await waitFor(() => {
        expect(mockedAPI.missionsAPI.refuser).toHaveBeenCalled();
      });
    });

    test('should handle API errors', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.getMission.mockRejectedValue({
        response: { status: 404, data: { message: 'Mission not found' } }
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(screen.getByText(/Erreur de chargement/i)).toBeInTheDocument();
      });
    });
  });

  describe('Photos API', () => {
    test('should get photos for mission', async () => {
      const mockedAPI = require('../../api');
      const mockPhotos = [
        { id: 'photo-1', nomFichier: 'test.jpg', etape: 'AVANT_REPARATION' }
      ];
      mockedAPI.photosAPI.getPhotos.mockResolvedValue({ data: mockPhotos });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.photosAPI.getPhotos).toHaveBeenCalledWith('1');
      });
    });

    test('should upload photos', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.photosAPI.upload.mockResolvedValue({ 
        data: { id: 'new-photo', nomFichier: 'new.jpg' } 
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const photosTab = screen.getByText(/Photos/i);
        fireEvent.click(photosTab);
      });
      
      // Mock file upload
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      
      await waitFor(() => {
        expect(mockedAPI.photosAPI.upload).toHaveBeenCalled();
      });
    });
  });

  describe('Devis API', () => {
    test('should get devis for mission', async () => {
      const mockedAPI = require('../../api');
      const mockDevis = [
        { id: 'devis-1', montantTotal: 1500, statut: 'EN_ATTENTE' }
      ];
      mockedAPI.devisAPI.getDevis.mockResolvedValue({ data: mockDevis });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.devisAPI.getDevis).toHaveBeenCalledWith('1');
      });
    });

    test('should create devis', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.devisAPI.createDevis.mockResolvedValue({ 
        data: { id: 'new-devis', montantTotal: 2000 } 
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const devisTab = screen.getByText(/Devis/i);
        fireEvent.click(devisTab);
      });
      
      await waitFor(() => {
        expect(mockedAPI.devisAPI.createDevis).toHaveBeenCalled();
      });
    });

    test('should accord devis', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.devisAPI.accorder.mockResolvedValue({ 
        data: { id: 'devis-1', statut: 'ACCORDE' } 
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const devisTab = screen.getByText(/Devis/i);
        fireEvent.click(devisTab);
      });
      
      await waitFor(() => {
        expect(mockedAPI.devisAPI.accorder).toHaveBeenCalled();
      });
    });
  });

  describe('Expertise API', () => {
    test('should get expertise avant', async () => {
      const mockedAPI = require('../../api');
      const mockExpertise = {
        id: 'exp-1',
        dateExpertise: '2024-01-01',
        ville: 'Paris'
      };
      mockedAPI.expertiseAvantAPI.getExpertise.mockResolvedValue({ data: mockExpertise });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.expertiseAvantAPI.getExpertise).toHaveBeenCalledWith('1');
      });
    });

    test('should create/update expertise avant', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.expertiseAvantAPI.createOrUpdate.mockResolvedValue({ 
        data: { id: 'exp-1', dateExpertise: '2024-01-01' } 
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const expertiseTab = screen.getByText(/Dossier expert/i);
        fireEvent.click(expertiseTab);
      });
      
      await waitFor(() => {
        expect(mockedAPI.expertiseAvantAPI.createOrUpdate).toHaveBeenCalled();
      });
    });

    test('should calculate VVADE', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.expertiseAvantAPI.calculerVVADE.mockResolvedValue({
        data: { vvadeCalculee: 8000, tauxVvade: 15.5 }
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const expertiseTab = screen.getByText(/Dossier expert/i);
        fireEvent.click(expertiseTab);
      });
      
      await waitFor(() => {
        expect(mockedAPI.expertiseAvantAPI.calculerVVADE).toHaveBeenCalled();
      });
    });
  });

  describe('Documents API', () => {
    test('should get documents for mission', async () => {
      const mockedAPI = require('../../api');
      const mockDocuments = [
        { id: 'doc-1', nomDocument: 'test.pdf', categorie: 'DEVIS_IMAGE' }
      ];
      mockedAPI.documentsAPI.getDocuments.mockResolvedValue({ data: mockDocuments });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.documentsAPI.getDocuments).toHaveBeenCalledWith('1');
      });
    });

    test('should upload documents', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.documentsAPI.upload.mockResolvedValue({ 
        data: { id: 'new-doc', urlDocument: 'http://example.com/doc.pdf' } 
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.documentsAPI.upload).toHaveBeenCalled();
      });
    });
  });

  describe('Users API', () => {
    test('should get experts list', async () => {
      const mockedAPI = require('../../api');
      const mockExperts = [
        { id: 'expert-1', nom: 'Expert 1', role: 'EXPERT' },
        { id: 'expert-2', nom: 'Expert 2', role: 'EXPERT' }
      ];
      mockedAPI.usersAPI.getExperts.mockResolvedValue({ data: mockExperts });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.usersAPI.getExperts).toHaveBeenCalled();
      });
    });
  });

  describe('Garages API', () => {
    test('should get garages list', async () => {
      const mockedAPI = require('../../api');
      const mockGarages = [
        { id: 'garage-1', nom: 'Garage 1', adresse: 'Address 1' },
        { id: 'garage-2', nom: 'Garage 2', adresse: 'Address 2' }
      ];
      mockedAPI.garagesAPI.getAll.mockResolvedValue({ data: mockGarages });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.garagesAPI.getAll).toHaveBeenCalled();
      });
    });

    test('should search garages', async () => {
      const mockedAPI = require('../../api');
      const mockSearchResults = [
        { id: 'garage-1', nom: 'Test Garage', adresse: 'Test Address' }
      ];
      mockedAPI.garagesAPI.search.mockResolvedValue({ data: mockSearchResults });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.garagesAPI.search).toHaveBeenCalled();
      });
    });
  });

  describe('Timeline API', () => {
    test('should get timeline for mission', async () => {
      const mockedAPI = require('../../api');
      const mockTimelines = [
        { id: 'timeline-1', etape: 'CREATION', dateEtape: '2024-01-01' }
      ];
      mockedAPI.timelineAPI.getTimelines.mockResolvedValue({ data: mockTimelines });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.timelineAPI.getTimelines).toHaveBeenCalledWith('1');
      });
    });
  });

  describe('Factures API', () => {
    test('should get factures for mission', async () => {
      const mockedAPI = require('../../api');
      const mockFactures = [
        { id: 'facture-1', montant: 1500, statut: 'EN_ATTENTE' }
      ];
      mockedAPI.facturesReparationAPI.getByMission.mockResolvedValue({ data: mockFactures });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.facturesReparationAPI.getByMission).toHaveBeenCalledWith('1');
      });
    });

    test('should approve facture', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.facturesReparationAPI.approuver.mockResolvedValue({ 
        data: { id: 'facture-1', statut: 'APPROUVEE' } 
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(mockedAPI.facturesReparationAPI.approuver).toHaveBeenCalled();
      });
    });
  });

  describe('API Error Handling', () => {
    test('should handle network errors', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.getMission.mockRejectedValue(new Error('Network Error'));
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(screen.getByText(/Erreur de chargement/i)).toBeInTheDocument();
      });
    });

    test('should handle timeout errors', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.getMission.mockRejectedValue({ 
        code: 'ECONNABORTED', 
        message: 'timeout' 
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(screen.getByText(/Erreur de chargement/i)).toBeInTheDocument();
      });
    });

    test('should handle 401 unauthorized', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.getMission.mockRejectedValue({
        response: { status: 401, data: { message: 'Unauthorized' } }
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(screen.getByText(/Erreur de chargement/i)).toBeInTheDocument();
      });
    });

    test('should handle 500 server error', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.getMission.mockRejectedValue({
        response: { status: 500, data: { message: 'Internal Server Error' } }
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        expect(screen.getByText(/Erreur de chargement/i)).toBeInTheDocument();
      });
    });
  });

  describe('API Response Validation', () => {
    test('should validate mission data structure', async () => {
      const mockedAPI = require('../../api');
      const invalidMission = { id: '1' }; // Missing required fields
      mockedAPI.missionsAPI.getMission.mockResolvedValue({ data: invalidMission });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        // Should handle missing fields gracefully
        expect(screen.getByText('SIN-001')).toBeInTheDocument();
      });
    });

    test('should handle empty responses', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.photosAPI.getPhotos.mockResolvedValue({ data: [] });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const photosTab = screen.getByText(/Photos/i);
        fireEvent.click(photosTab);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Aucune photo/i)).toBeInTheDocument();
      });
    });
  });
});
