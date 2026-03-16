import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import ExpertiseAvantForm from '../../components/ExpertiseAvantForm';
import ExpertiseContradictoireForm from '../../components/ExpertiseContradictoireForm';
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
  },
  documentsAPI: {
    getDocuments: jest.fn(),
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

const mockExpertiseAvant = {
  id: 'exp-1',
  dateExpertise: '2024-01-01',
  ville: 'Paris',
  adresse: '123 Rue Test',
  kilometrage: 50000,
  etatVehicule: 'BON_ETAT',
  estimationDommage: 1500,
  reforme: false,
  vvadeCalculee: 8000,
  tauxVvade: 15.5,
  observation: 'Test observation',
  entretienVehicule: 'Bon entretien',
};

const mockExpertiseContradictoire = {
  id: 'exp-ctr-1',
  nomExpertAdverse: 'Expert Adverse',
  dateDemande: '2024-01-01',
  dateDesignation: '2024-01-02',
  dateExpertise: '2024-01-05',
  accordExperts: 'OUI',
  observation: 'Accord trouvé',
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

describe('Expertise Forms Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    const { missionsAPI, photosAPI, devisAPI, documentsAPI, expertiseAvantAPI, expertiseContradictoireAPI, arbitrageAPI, timelineAPI, usersAPI, facturesReparationAPI, garagesAPI, rapportsAPI } = require('../../api');
    
    missionsAPI.getMission.mockResolvedValue({ data: mockMission });
    photosAPI.getPhotos.mockResolvedValue({ data: [] });
    devisAPI.getDevis.mockResolvedValue({ data: [] });
    documentsAPI.getDocuments.mockResolvedValue({ data: [] });
    expertiseAvantAPI.getExpertise.mockResolvedValue({ data: mockExpertiseAvant });
    expertiseContradictoireAPI.getExpertise.mockResolvedValue({ data: mockExpertiseContradictoire });
    arbitrageAPI.getArbitrage.mockResolvedValue({ data: null });
    timelineAPI.getTimelines.mockResolvedValue({ data: [] });
    usersAPI.getExperts.mockResolvedValue({ data: [] });
    facturesReparationAPI.getByMission.mockResolvedValue({ data: [] });
    garagesAPI.getAll.mockResolvedValue({ data: [] });
    rapportsAPI.getRapports.mockResolvedValue({ data: [] });
  });

  describe('Expertise Avant Form', () => {
    test('should display expertise avant form correctly', () => {
      renderWithProviders(
        <ExpertiseAvantForm 
          missionId="1" 
          existingData={mockExpertiseAvant} 
          onSave={jest.fn()} 
        />
      );
      
      expect(screen.getByText(/Expertise Avant Réparation/i)).toBeInTheDocument();
      expect(screen.getByDisplayValue('2024-01-01')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Paris')).toBeInTheDocument();
      expect(screen.getByDisplayValue('123 Rue Test')).toBeInTheDocument();
      expect(screen.getByDisplayValue('50000')).toBeInTheDocument();
    });

    test('should submit expertise avant form successfully', async () => {
      const { expertiseAvantAPI } = require('../../api');
      expertiseAvantAPI.createOrUpdate.mockResolvedValue({ data: mockExpertiseAvant });
      const mockOnSave = jest.fn();
      
      renderWithProviders(
        <ExpertiseAvantForm 
          missionId="1" 
          existingData={null} 
          onSave={mockOnSave} 
        />
      );
      
      // Fill form
      fireEvent.change(screen.getByLabelText(/date expertise/i), { target: { value: '2024-01-01' } });
      fireEvent.change(screen.getByLabelText(/ville/i), { target: { value: 'Paris' } });
      fireEvent.change(screen.getByLabelText(/adresse/i), { target: { value: '123 Rue Test' } });
      fireEvent.change(screen.getByLabelText(/kilometrage/i), { target: { value: '50000' } });
      
      // Submit form
      fireEvent.click(screen.getByText(/Enregistrer/i));
      
      await waitFor(() => {
        expect(expertiseAvantAPI.createOrUpdate).toHaveBeenCalledWith('1', expect.objectContaining({
          dateExpertise: '2024-01-01',
          ville: 'Paris',
          adresse: '123 Rue Test',
          kilometrage: 50000,
        }));
        expect(mockOnSave).toHaveBeenCalled();
      });
    });

    test('should calculate VVADE classique', async () => {
      const { expertiseAvantAPI } = require('../../api');
      expertiseAvantAPI.calculerVVADE.mockResolvedValue({
        data: {
          vvadeCalculee: 8000,
          tauxVvade: 15.5,
          estIrreparable: false,
          seuilEconomique: 7500,
          totalPerte: 13000,
        }
      });
      
      renderWithProviders(
        <ExpertiseAvantForm 
          missionId="1" 
          existingData={null} 
          onSave={jest.fn()} 
        />
      );
      
      // Open VVADE modal
      fireEvent.click(screen.getByText(/VVADE/i));
      
      await waitFor(() => {
        expect(screen.getByText(/Calculer VVADE/i)).toBeInTheDocument();
      });
      
      // Fill VVADE form
      fireEvent.change(screen.getByPlaceholderText(/valeur du véhicule/i), { target: { value: '15000' } });
      fireEvent.change(screen.getByPlaceholderText(/coût réparation/i), { target: { value: '5000' } });
      fireEvent.change(screen.getByPlaceholderText(/valeur épaves/i), { target: { value: '2000' } });
      
      // Calculate
      fireEvent.click(screen.getByText(/Calculer/i));
      
      await waitFor(() => {
        expect(expertiseAvantAPI.calculerVVADE).toHaveBeenCalledWith('1', {
          valeurVehicule: 15000,
          coutReparation: 5000,
          valeurEpaves: 2000,
        });
      });
    });

    test('should calculate VVADE Argus', async () => {
      const { expertiseAvantAPI } = require('../../api');
      expertiseAvantAPI.calculerVVADEArgus.mockResolvedValue({
        data: {
          vvade: 8500,
          valeurBase: 12000,
          coefficientMarque: 1.1,
          decoteAge: 0.2,
          decoteKilometrage: 0.15,
          coefficientEtat: 0.9,
          ageVehicule: 3,
        }
      });
      
      renderWithProviders(
        <ExpertiseAvantForm 
          missionId="1" 
          existingData={null} 
          onSave={jest.fn()} 
        />
      );
      
      // Open VVADE Argus modal
      fireEvent.click(screen.getByText(/Argus/i));
      
      await waitFor(() => {
        expect(screen.getByText(/Barème Argus/i)).toBeInTheDocument();
      });
      
      // Fill Argus form
      fireEvent.change(screen.getByPlaceholderText(/marque/i), { target: { value: 'RENAULT' } });
      fireEvent.change(screen.getByPlaceholderText(/modèle/i), { target: { value: 'CLIO' } });
      fireEvent.change(screen.getByPlaceholderText(/année/i), { target: { value: '2020' } });
      fireEvent.change(screen.getByPlaceholderText(/kilométrage/i), { target: { value: '50000' } });
      
      // Calculate
      fireEvent.click(screen.getByText(/Calculer/i));
      
      await waitFor(() => {
        expect(expertiseAvantAPI.calculerVVADEArgus).toHaveBeenCalledWith('1', {
          marque: 'RENAULT',
          modele: 'CLIO',
          annee: 2020,
          kilometrage: 50000,
          etat: 'BON',
        });
      });
    });

    test('should upload carnet entretien', async () => {
      const { expertiseAvantAPI } = require('../../api');
      expertiseAvantAPI.uploadCarnetEntretien.mockResolvedValue({
        data: { urlCarnetEntretien: 'http://example.com/carnet.pdf' }
      });
      
      renderWithProviders(
        <ExpertiseAvantForm 
          missionId="1" 
          existingData={null} 
          onSave={jest.fn()} 
        />
      );
      
      // Select file
      const fileInput = screen.getByLabelText(/carnet/i);
      const file = new File(['test'], 'carnet.pdf', { type: 'application/pdf' });
      fireEvent.change(fileInput, { target: { files: [file] } });
      
      // Upload
      fireEvent.click(screen.getByRole('button', { name: /upload/i }));
      
      await waitFor(() => {
        expect(expertiseAvantAPI.uploadCarnetEntretien).toHaveBeenCalled();
      });
    });
  });

  describe('Expertise Contradictoire Form', () => {
    test('should display expertise contradictoire form correctly', () => {
      renderWithProviders(
        <ExpertiseContradictoireForm 
          missionId="1" 
          existingData={mockExpertiseContradictoire} 
          onSave={jest.fn()} 
        />
      );
      
      expect(screen.getByText(/Expertise Contradictoire/i)).toBeInTheDocument();
      expect(screen.getByDisplayValue('Expert Adverse')).toBeInTheDocument();
      expect(screen.getByDisplayValue('2024-01-01')).toBeInTheDocument();
      expect(screen.getByDisplayValue('2024-01-02')).toBeInTheDocument();
    });

    test('should initier expertise contradictoire', async () => {
      const { expertiseContradictoireAPI } = require('../../api');
      expertiseContradictoireAPI.initier.mockResolvedValue({ data: { dateDemande: '2024-01-01' } });
      
      renderWithProviders(
        <ExpertiseContradictoireForm 
          missionId="1" 
          existingData={null} 
          onSave={jest.fn()} 
        />
      );
      
      // Fill expert adverse
      fireEvent.change(screen.getByLabelText(/expert adverse/i), { 
        target: { value: 'Expert Adverse' } 
      });
      
      // Initier
      fireEvent.click(screen.getByText(/Initier/i));
      
      await waitFor(() => {
        expect(expertiseContradictoireAPI.initier).toHaveBeenCalledWith('1', 'Expert Adverse');
      });
    });

    test('should designer expert adverse', async () => {
      const { expertiseContradictoireAPI } = require('../../api');
      expertiseContradictoireAPI.designer.mockResolvedValue({ 
        data: { dateDesignation: '2024-01-02' } 
      });
      
      renderWithProviders(
        <ExpertiseContradictoireForm 
          missionId="1" 
          existingData={{ 
            nomExpertAdverse: 'Expert Adverse',
            dateDemande: '2024-01-01'
          }} 
          onSave={jest.fn()} 
        />
      );
      
      // Designer
      fireEvent.click(screen.getByText(/Désigner/i));
      
      await waitFor(() => {
        expect(expertiseContradictoireAPI.designer).toHaveBeenCalledWith('1', 'Expert Adverse');
      });
    });

    test('should complete expertise contradictoire', async () => {
      const { expertiseContradictoireAPI } = require('../../api');
      expertiseContradictoireAPI.createOrUpdate.mockResolvedValue({ data: mockExpertiseContradictoire });
      const mockOnSave = jest.fn();
      
      renderWithProviders(
        <ExpertiseContradictoireForm 
          missionId="1" 
          existingData={{ 
            nomExpertAdverse: 'Expert Adverse',
            dateDemande: '2024-01-01',
            dateDesignation: '2024-01-02'
          }} 
          onSave={mockOnSave} 
        />
      );
      
      // Fill form
      fireEvent.change(screen.getByLabelText(/date expertise/i), { 
        target: { value: '2024-01-05' } 
      });
      fireEvent.change(screen.getByLabelText(/accord experts/i), { 
        target: { value: 'OUI' } 
      });
      fireEvent.change(screen.getByLabelText(/observation/i), { 
        target: { value: 'Accord trouvé' } 
      });
      
      // Submit
      fireEvent.click(screen.getByText(/Enregistrer/i));
      
      await waitFor(() => {
        expect(expertiseContradictoireAPI.createOrUpdate).toHaveBeenCalledWith('1', expect.objectContaining({
          dateExpertise: '2024-01-05',
          accordExperts: 'OUI',
          observation: 'Accord trouvé',
        }));
        expect(mockOnSave).toHaveBeenCalled();
      });
    });
  });

  describe('Integration in Mission Detail', () => {
    test('should show expertise tabs in mission detail', async () => {
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const expertiseTab = screen.getByRole('button', { name: /Expertise/i });
        fireEvent.click(expertiseTab);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Expertise Avant Réparation/i)).toBeInTheDocument();
        expect(screen.getByText(/Expertise Contradictoire/i)).toBeInTheDocument();
      });
    });

    test('should display existing expertise data', async () => {
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const expertiseTab = screen.getByRole('button', { name: /Expertise/i });
        fireEvent.click(expertiseTab);
      });
      
      await waitFor(() => {
        expect(screen.getByDisplayValue('Paris')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Expert Adverse')).toBeInTheDocument();
      });
    });
  });
});
