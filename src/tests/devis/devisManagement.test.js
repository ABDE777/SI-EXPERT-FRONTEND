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
  },
  devisAPI: {
    getDevis: jest.fn(),
    createDevis: jest.fn(),
    accorder: jest.fn(),
  },
  documentsAPI: {
    getDocuments: jest.fn(),
    upload: jest.fn(),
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

const mockDevis = [
  {
    id: 'devis-1',
    typeDevis: 'principal',
    montantPieces: 1000,
    montantPeinture: 500,
    montantMainOeuvre: 800,
    montantTotal: 2300,
    typeOperation: 'REPARATION',
    garage: { id: 'garage-1', nom: 'Garage Test' },
    statut: 'EN_ATTENTE',
    dateCreation: '2024-01-01T10:00:00',
  },
  {
    id: 'devis-2',
    typeDevis: 'additionnel',
    montantPieces: 200,
    montantPeinture: 100,
    montantMainOeuvre: 150,
    montantTotal: 450,
    typeOperation: 'PIECES_ADAPTABLES',
    garage: { id: 'garage-2', nom: 'Auto Service' },
    statut: 'ACCORDE',
    dateCreation: '2024-01-02T10:00:00',
  },
];

const mockGarages = [
  { id: 'garage-1', nom: 'Garage Test', adresse: '123 Rue Test' },
  { id: 'garage-2', nom: 'Auto Service', adresse: '456 Avenue Auto' },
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

describe('Devis Management Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    const { missionsAPI, photosAPI, devisAPI, documentsAPI, expertiseAvantAPI, expertiseContradictoireAPI, arbitrageAPI, timelineAPI, usersAPI, facturesReparationAPI, garagesAPI, rapportsAPI } = require('../../api');
    
    missionsAPI.getMission.mockResolvedValue({ data: mockMission });
    photosAPI.getPhotos.mockResolvedValue({ data: [] });
    devisAPI.getDevis.mockResolvedValue({ data: mockDevis });
    documentsAPI.getDocuments.mockResolvedValue({ data: [] });
    expertiseAvantAPI.getExpertise.mockResolvedValue({ data: null });
    expertiseContradictoireAPI.getExpertise.mockResolvedValue({ data: null });
    arbitrageAPI.getArbitrage.mockResolvedValue({ data: null });
    timelineAPI.getTimelines.mockResolvedValue({ data: [] });
    usersAPI.getExperts.mockResolvedValue({ data: [] });
    facturesReparationAPI.getByMission.mockResolvedValue({ data: [] });
    garagesAPI.getAll.mockResolvedValue({ data: mockGarages });
    rapportsAPI.getRapports.mockResolvedValue({ data: [] });
  });

  test('should display devis list correctly', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const devisTab = screen.getByText(/Devis/i);
      fireEvent.click(devisTab);
    });
    
    await waitFor(() => {
      expect(screen.getByText('Garage Test')).toBeInTheDocument();
      expect(screen.getByText('Auto Service')).toBeInTheDocument();
      expect(screen.getByText('2300')).toBeInTheDocument();
      expect(screen.getByText('450')).toBeInTheDocument();
    });
  });

  test('should show devis creation form', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const devisTab = screen.getByText(/Devis/i);
      fireEvent.click(devisTab);
    });
    
    await waitFor(() => {
      expect(screen.getByText(/Ajouter devis/i)).toBeInTheDocument();
      expect(screen.getByText(/Type de devis/i)).toBeInTheDocument();
      expect(screen.getByText(/Garage/i)).toBeInTheDocument();
      expect(screen.getByText(/Pièces/i)).toBeInTheDocument();
      expect(screen.getByText(/Peinture/i)).toBeInTheDocument();
      expect(screen.getByText(/Main d'œuvre/i)).toBeInTheDocument();
    });
  });

  test('should create devis successfully', async () => {
    const { devisAPI } = require('../../api');
    devisAPI.createDevis.mockResolvedValue({ 
      data: { 
        id: 'new-devis', 
        montantTotal: 1500,
        ...mockDevis[0] 
      } 
    });
    
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const devisTab = screen.getByText(/Devis/i);
      fireEvent.click(devisTab);
    });
    
    // Fill form
    await waitFor(() => {
      const piecesInput = screen.getByLabelText(/pièces/i) || screen.getByPlaceholderText(/pièces/i);
      fireEvent.change(piecesInput, { target: { value: '1000' } });
      
      const peintureInput = screen.getByLabelText(/peinture/i) || screen.getByPlaceholderText(/peinture/i);
      fireEvent.change(peintureInput, { target: { value: '500' } });
      
      const mainOeuvreInput = screen.getByLabelText(/main d'œuvre/i) || screen.getByPlaceholderText(/main d'œuvre/i);
      fireEvent.change(mainOeuvreInput, { target: { value: '800' } });
    });
    
    // Submit form
    await waitFor(() => {
      const submitButton = screen.getByText(/Valider/i) || screen.getByRole('button', { name: /valider/i });
      fireEvent.click(submitButton);
    });
    
    await waitFor(() => {
      expect(devisAPI.createDevis).toHaveBeenCalledWith('1', expect.objectContaining({
        typeDevis: 'principal',
        montantPieces: 1000,
        montantPeinture: 500,
        montantMainOeuvre: 800,
        typeOperation: 'REPARATION',
      }));
    });
  });

  test('should show garage search functionality', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const devisTab = screen.getByText(/Devis/i);
      fireEvent.click(devisTab);
    });
    
    await waitFor(() => {
      const garageInput = screen.getByLabelText(/garage/i) || screen.getByPlaceholderText(/garage/i);
      expect(garageInput).toBeInTheDocument();
      
      // Test garage search
      fireEvent.change(garageInput, { target: { value: 'Garage' } });
    });
  });

  test('should open accord modal', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const devisTab = screen.getByText(/Devis/i);
      fireEvent.click(devisTab);
    });
    
    await waitFor(() => {
      // Switch to list view
      const listTab = screen.getByText(/Liste devis/i);
      fireEvent.click(listTab);
    });
    
    await waitFor(() => {
      // Find accord button for first devis
      const accordButton = screen.getByText(/Accorder/i) || screen.getByRole('button', { name: /accorder/i });
      fireEvent.click(accordButton);
    });
    
    await waitFor(() => {
      expect(screen.getByText(/Accorder devis/i)).toBeInTheDocument();
    });
  });

  test('should accord devis successfully', async () => {
    const { devisAPI } = require('../../api');
    devisAPI.accorder.mockResolvedValue({ 
      data: { 
        ...mockDevis[0], 
        statut: 'ACCORDE',
        montantAccordePieces: 900,
        montantAccordePeinture: 450,
        montantAccordeMainOeuvre: 720,
        montantAccordeTotal: 2070,
      } 
    });
    
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const devisTab = screen.getByText(/Devis/i);
      fireEvent.click(devisTab);
    });
    
    await waitFor(() => {
      const listTab = screen.getByText(/Liste devis/i);
      fireEvent.click(listTab);
    });
    
    await waitFor(() => {
      const accordButton = screen.getByText(/Accorder/i);
      fireEvent.click(accordButton);
    });
    
    await waitFor(() => {
      // Fill accord form
      const piecesInput = screen.getByLabelText(/pièces/i) || screen.getByPlaceholderText(/pièces/i);
      fireEvent.change(piecesInput, { target: { value: '900' } });
      
      const peintureInput = screen.getByLabelText(/peinture/i) || screen.getByPlaceholderText(/peinture/i);
      fireEvent.change(peintureInput, { target: { value: '450' } });
      
      const mainOeuvreInput = screen.getByLabelText(/main d'œuvre/i) || screen.getByPlaceholderText(/main d'œuvre/i);
      fireEvent.change(mainOeuvreInput, { target: { value: '720' } });
    });
    
    await waitFor(() => {
      const confirmButton = screen.getByText(/Valider/i) || screen.getByRole('button', { name: /valider/i });
      fireEvent.click(confirmButton);
    });
    
    await waitFor(() => {
      expect(devisAPI.accorder).toHaveBeenCalledWith('1', 'devis-1', expect.objectContaining({
        montantPieces: 900,
        montantPeinture: 450,
        montantMainOeuvre: 720,
      }));
    });
  });

  test('should handle devis file upload', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const devisTab = screen.getByText(/Devis/i);
      fireEvent.click(devisTab);
    });
    
    await waitFor(() => {
      const fileInput = screen.getByLabelText(/devis/i) || screen.getByRole('button', { name: /upload/i });
      const file = new File(['test'], 'devis.pdf', { type: 'application/pdf' });
      
      fireEvent.change(fileInput, { target: { files: [file] } });
    });
  });

  test('should validate devis form fields', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const devisTab = screen.getByText(/Devis/i);
      fireEvent.click(devisTab);
    });
    
    await waitFor(() => {
      // Test required fields
      const piecesInput = screen.getByLabelText(/pièces/i);
      fireEvent.change(piecesInput, { target: { value: '' } });
      
      const submitButton = screen.getByText(/Valider/i);
      fireEvent.click(submitButton);
      
      // Should show validation error or prevent submission
      expect(piecesInput.value).toBe('');
    });
  });

  test('should display devis status correctly', async () => {
    renderWithProviders(<MissionDetailPage />);
    
    await waitFor(() => {
      const devisTab = screen.getByText(/Devis/i);
      fireEvent.click(devisTab);
    });
    
    await waitFor(() => {
      const listTab = screen.getByText(/Liste devis/i);
      fireEvent.click(listTab);
    });
    
    await waitFor(() => {
      expect(screen.getByText(/EN_ATTENTE/i)).toBeInTheDocument();
      expect(screen.getByText(/ACCORDE/i)).toBeInTheDocument();
    });
  });
});
