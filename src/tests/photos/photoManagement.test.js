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
  },
  photosAPI: {
    getPhotos: jest.fn(),
    upload: jest.fn(),
  },
  devisAPI: {
    getDevis: jest.fn(),
  },
  documentsAPI: {
    getDocuments: jest.fn(),
  },
  expertiseAvantAPI: {
    getExpertise: jest.fn(),
  },
  expertiseContradictoireAPI: {
    getExpertise: jest.fn(),
  },
  arbitrageAPI: {
    getArbitrage: jest.fn(),
  },
  timelineAPI: {
    getTimelines: jest.fn(),
  },
  usersAPI: {
    getExperts: jest.fn(),
  },
  facturesReparationAPI: {
    getByMission: jest.fn(),
  },
  garagesAPI: {
    getAll: jest.fn(),
  },
  rapportsAPI: {
    getRapports: jest.fn(),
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

const mockPhotos = [
  {
    id: 'photo-1',
    nomFichier: 'photo1.jpg',
    etape: 'AVANT_REPARATION',
    categorie: 'DOMMAGES_AVANT',
    dateUpload: '2024-01-01T10:00:00',
  },
  {
    id: 'photo-2',
    nomFichier: 'photo2.jpg',
    etape: 'EN_COURS_REPARATION',
    categorie: 'VUE_GENERALE_VEHICULE',
    dateUpload: '2024-01-02T10:00:00',
  },
];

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

describe('Photo Management Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    const { missionsAPI, photosAPI, devisAPI, documentsAPI, expertiseAvantAPI, expertiseContradictoireAPI, arbitrageAPI, timelineAPI, usersAPI, facturesReparationAPI, garagesAPI, rapportsAPI } = require('../../api');
    
    missionsAPI.getMission.mockResolvedValue({ data: mockMission });
    photosAPI.getPhotos.mockResolvedValue({ data: mockPhotos });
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

  test('should display photos correctly', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const photosTab = screen.getByText(/Photos/i);
      fireEvent.click(photosTab);
    });
    
    await waitFor(() => {
      expect(screen.getByText('photo1.jpg')).toBeInTheDocument();
      expect(screen.getByText('photo2.jpg')).toBeInTheDocument();
    });
  });

  test('should show photo upload form', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const photosTab = screen.getByText(/Photos/i);
      fireEvent.click(photosTab);
    });
    
    await waitFor(() => {
      expect(screen.getByText(/Importer des photos/i)).toBeInTheDocument();
      expect(screen.getByText(/Avant réparation/i)).toBeInTheDocument();
      expect(screen.getByText(/En cours de réparation/i)).toBeInTheDocument();
      expect(screen.getByText(/Après réparation/i)).toBeInTheDocument();
    });
  });

  test('should allow selecting photo category', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const photosTab = screen.getByText(/Photos/i);
      fireEvent.click(photosTab);
    });
    
    await waitFor(() => {
      const categorySelect = screen.getByLabelText(/catégorie/i) || screen.getByRole('combobox');
      fireEvent.change(categorySelect, { target: { value: 'DOMMAGES_AVANT' } });
      
      expect(categorySelect.value).toBe('DOMMAGES_AVANT');
    });
  });

  test('should upload photos successfully', async () => {
    const { photosAPI } = require('../../api');
    photosAPI.upload.mockResolvedValue({ data: { id: 'new-photo', nomFichier: 'new-photo.jpg' } });
    
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const photosTab = screen.getByText(/Photos/i);
      fireEvent.click(photosTab);
    });
    
    // Mock file input
    const fileInput = screen.getByLabelText(/choisir des fichiers/i) || screen.getByRole('button', { name: /upload/i });
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    
    // Simulate file selection
    fireEvent.change(fileInput, { target: { files: [file] } });
    
    await waitFor(() => {
      const uploadButton = screen.getByText(/Uploader/i);
      fireEvent.click(uploadButton);
    });
    
    await waitFor(() => {
      expect(photosAPI.upload).toHaveBeenCalled();
    });
  });

  test('should filter photos by step', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const photosTab = screen.getByText(/Photos/i);
      fireEvent.click(photosTab);
    });
    
    await waitFor(() => {
      const etapeSelect = screen.getByLabelText(/étape/i) || screen.getByRole('combobox', { name: /étape/i });
      fireEvent.change(etapeSelect, { target: { value: 'AVANT_REPARATION' } });
      
      expect(etapeSelect.value).toBe('AVANT_REPARATION');
    });
  });

  test('should display photo categories correctly', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const photosTab = screen.getByText(/Photos/i);
      fireEvent.click(photosTab);
    });
    
    await waitFor(() => {
      expect(screen.getByText(/Document de base/i)).toBeInTheDocument();
      expect(screen.getByText(/Constat/i)).toBeInTheDocument();
      expect(screen.getByText(/Vue Générale du Véhicule/i)).toBeInTheDocument();
      expect(screen.getByText(/Dommages Avant/i)).toBeInTheDocument();
      expect(screen.getByText(/Dommages Arrière/i)).toBeInTheDocument();
      expect(screen.getByText(/Dommages Latéraux/i)).toBeInTheDocument();
      expect(screen.getByText(/Dommages Intérieur/i)).toBeInTheDocument();
      expect(screen.getByText(/Sous le Capot/i)).toBeInTheDocument();
      expect(screen.getByText(/Plaque d'Immatriculation/i)).toBeInTheDocument();
      expect(screen.getByText(/Numéro VIN/i)).toBeInTheDocument();
      expect(screen.getByText(/Compteur Kilométrique/i)).toBeInTheDocument();
    });
  });

  test('should handle photo deletion', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const photosTab = screen.getByText(/Photos/i);
      fireEvent.click(photosTab);
    });
    
    await waitFor(() => {
      // Look for delete button
      const deleteButton = screen.getByLabelText(/supprimer/i) || screen.getByRole('button', { name: /supprimer/i });
      expect(deleteButton).toBeInTheDocument();
    });
  });

  test('should show photo preview', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const photosTab = screen.getByText(/Photos/i);
      fireEvent.click(photosTab);
    });
    
    await waitFor(() => {
      // Check if photo elements are rendered
      const photoElements = screen.getAllByAltText(/photo/i);
      expect(photoElements.length).toBeGreaterThan(0);
    });
  });
});
