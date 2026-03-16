import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import MissionDetailPage from '../../pages/MissionDetailPage';
import { AuthProvider } from '../../context/AuthContext';
import i18n from '../../i18n';

// Mock API
jest.mock('../../api', () => ({
  missionsAPI: {
    getMission: jest.fn(),
    accepter: jest.fn(),
    refuser: jest.fn(),
    affecter: jest.fn(),
  },
  photosAPI: {
    getPhotos: jest.fn(),
    upload: jest.fn(),
  },
  devisAPI: {
    getDevis: jest.fn(),
    createDevis: jest.fn(),
    accorder: jest.fn(),
  },
  documentsAPI: {
    getDocuments: jest.fn(),
    upload: jest.fn(),
    download: jest.fn(),
  },
  expertiseAvantAPI: {
    getExpertise: jest.fn(),
    createOrUpdate: jest.fn(),
  },
  expertiseContradictoireAPI: {
    getExpertise: jest.fn(),
    createOrUpdate: jest.fn(),
  },
  arbitrageAPI: {
    getArbitrage: jest.fn(),
    createOrUpdate: jest.fn(),
  },
  timelineAPI: {
    getTimelines: jest.fn(),
  },
  usersAPI: {
    getExperts: jest.fn(),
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
  statut: 'NOUVELLE',
  typeMission: 'EXPERTISE_AUTOMOBILE',
  nomAssure: 'John Doe',
  telephoneAssure: '0600000000',
  immatriculation: '123-ABC-456',
  marqueVehicule: 'Renault',
  modeleVehicule: 'Clio',
  anneeVehicule: '2020',
  parcours: 'CLASSIQUE',
  dateCreation: '2024-01-01T10:00:00',
  expertId: 'expert-1',
  expertNom: 'Expert Test',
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

describe('Mission Workflow Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock API responses
    const { missionsAPI, photosAPI, devisAPI, documentsAPI, expertiseAvantAPI, expertiseContradictoireAPI, arbitrageAPI, timelineAPI, usersAPI, facturesReparationAPI, garagesAPI, rapportsAPI } = require('../../api');
    
    missionsAPI.getMission.mockResolvedValue({ data: mockMission });
    photosAPI.getPhotos.mockResolvedValue({ data: [] });
    devisAPI.getDevis.mockResolvedValue({ data: [] });
    documentsAPI.getDocuments.mockResolvedValue({ data: [] });
    expertiseAvantAPI.getExpertise.mockResolvedValue({ data: null });
    expertiseContradictoireAPI.getExpertise.mockResolvedValue({ data: null });
    arbitrageAPI.getArbitrage.mockResolvedValue({ data: null });
    timelineAPI.getTimelines.mockResolvedValue({ data: [] });
    usersAPI.getExperts.mockResolvedValue({ data: [] });
    facturesReparationAPI.getByMission.mockResolvedValue({ data: [] });
    garagesAPI.getAll.mockResolvedValue({ data: [] });
    rapportsAPI.getRapports.mockResolvedValue({ data: [] });
  });

  test('should display mission details correctly', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      expect(screen.getByText('SIN-001')).toBeInTheDocument();
      expect(screen.getByText('MIS-001')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('123-ABC-456')).toBeInTheDocument();
    });
  });

  test('should show action buttons for new mission', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      expect(screen.getByText(/Accepter/i)).toBeInTheDocument();
      expect(screen.getByText(/Refuser/i)).toBeInTheDocument();
    });
  });

  test('should accept mission successfully', async () => {
    const { missionsAPI } = require('../../api');
    missionsAPI.accepter.mockResolvedValue({ data: { ...mockMission, statut: 'ACCEPTEE' } });
    
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const acceptButton = screen.getByText(/Accepter/i);
      fireEvent.click(acceptButton);
    });
    
    await waitFor(() => {
      expect(missionsAPI.accepter).toHaveBeenCalledWith('1', false);
    });
  });

  test('should refuse mission with motif', async () => {
    const { missionsAPI } = require('../../api');
    missionsAPI.refuser.mockResolvedValue({ data: { ...mockMission, statut: 'REFUSEE' } });
    
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const refuseButton = screen.getByText(/Refuser/i);
      fireEvent.click(refuseButton);
    });
    
    // Wait for modal to appear
    await waitFor(() => {
      expect(screen.getByText(/motif/i)).toBeInTheDocument();
    });
    
    // Fill motif and submit
    const motifInput = screen.getByPlaceholderText(/motif/i) || screen.getByRole('textbox');
    fireEvent.change(motifInput, { target: { value: 'Mission non adaptée' } });
    
    const confirmButton = screen.getByText(/Confirmer/i) || screen.getByText(/Refuser/i);
    fireEvent.click(confirmButton);
    
    await waitFor(() => {
      expect(missionsAPI.refuser).toHaveBeenCalledWith('1', 'Mission non adaptée');
    });
  });

  test('should not allow actions if not assigned expert', async () => {
    const unassignedMission = { ...mockMission, expertId: 'other-expert' };
    const { missionsAPI } = require('../../api');
    missionsAPI.getMission.mockResolvedValue({ data: unassignedMission });
    
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      expect(screen.queryByText(/Accepter/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Refuser/i)).not.toBeInTheDocument();
    });
  });

  test('should display all tabs correctly', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      expect(screen.getByText(/Informations/i)).toBeInTheDocument();
      expect(screen.getByText(/Photos/i)).toBeInTheDocument();
      expect(screen.getByText(/Dossier expert/i)).toBeInTheDocument();
      expect(screen.getByText(/Devis/i)).toBeInTheDocument();
      expect(screen.getByText(/Rapports/i)).toBeInTheDocument();
      expect(screen.getByText(/Factures/i)).toBeInTheDocument();
      expect(screen.getByText(/Timeline/i)).toBeInTheDocument();
    });
  });

  test('should switch between tabs', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const photosTab = screen.getByText(/Photos/i);
      fireEvent.click(photosTab);
    });
    
    await waitFor(() => {
      expect(screen.getByText(/Importer des photos/i)).toBeInTheDocument();
    });
  });
});
