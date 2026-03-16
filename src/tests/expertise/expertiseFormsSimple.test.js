import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import ExpertiseAvantForm from '../../components/ExpertiseAvantForm';
import ExpertiseContradictoireForm from '../../components/ExpertiseContradictoireForm';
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
    createDevis: jest.fn(),
    accorder: jest.fn(),
  },
  documentsAPI: {
    getDocuments: jest.fn(),
    upload: jest.fn(),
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
    create: jest.fn(),
    approuver: jest.fn(),
    rejeter: jest.fn(),
  },
  garagesAPI: {
    getAll: jest.fn(),
  },
  rapportsAPI: {
    getRapports: jest.fn(),
    create: jest.fn(),
  },
}));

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

describe('Expertise Forms Simple Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Expertise Avant Form', () => {
    test('should render expertise avant form correctly', () => {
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
      const mockedAPI = require('../../api');
      mockedAPI.expertiseAvantAPI.createOrUpdate.mockResolvedValue({ data: mockExpertiseAvant });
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
        expect(mockedAPI.expertiseAvantAPI.createOrUpdate).toHaveBeenCalledWith('1', expect.objectContaining({
          dateExpertise: '2024-01-01',
          ville: 'Paris',
          adresse: '123 Rue Test',
          kilometrage: 50000,
        }));
        expect(mockOnSave).toHaveBeenCalled();
      });
    });

    test('should calculate VVADE classique', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.expertiseAvantAPI.calculerVVADE.mockResolvedValue({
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
        expect(mockedAPI.expertiseAvantAPI.calculerVVADE).toHaveBeenCalledWith('1', {
          valeurVehicule: 15000,
          coutReparation: 5000,
          valeurEpaves: 2000,
        });
      });
    });

    test('should upload carnet entretien', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.expertiseAvantAPI.uploadCarnetEntretien.mockResolvedValue({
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
        expect(mockedAPI.expertiseAvantAPI.uploadCarnetEntretien).toHaveBeenCalled();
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
      const mockedAPI = require('../../api');
      mockedAPI.expertiseContradictoireAPI.initier.mockResolvedValue({ data: { dateDemande: '2024-01-01' } });
      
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
        expect(mockedAPI.expertiseContradictoireAPI.initier).toHaveBeenCalledWith('1', 'Expert Adverse');
      });
    });

    test('should designer expert adverse', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.expertiseContradictoireAPI.designer.mockResolvedValue({ 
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
        expect(mockedAPI.expertiseContradictoireAPI.designer).toHaveBeenCalledWith('1', 'Expert Adverse');
      });
    });

    test('should complete expertise contradictoire', async () => {
      const mockedAPI = require('../../api');
      mockedAPI.expertiseContradictoireAPI.createOrUpdate.mockResolvedValue({ data: mockExpertiseContradictoire });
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
        expect(mockedAPI.expertiseContradictoireAPI.createOrUpdate).toHaveBeenCalledWith('1', expect.objectContaining({
          dateExpertise: '2024-01-05',
          accordExperts: 'OUI',
          observation: 'Accord trouvé',
        }));
        expect(mockOnSave).toHaveBeenCalled();
      });
    });
  });

  describe('Form Validation', () => {
    test('should validate required fields in expertise avant', () => {
      renderWithProviders(
        <ExpertiseAvantForm 
          missionId="1" 
          existingData={null} 
          onSave={jest.fn()} 
        />
      );
      
      // Try to submit empty form
      fireEvent.click(screen.getByText(/Enregistrer/i));
      
      // Should not call API if validation fails
      const mockedAPI = require('../../api');
      expect(mockedAPI.expertiseAvantAPI.createOrUpdate).not.toHaveBeenCalled();
    });

    test('should validate expert adverse name in contradictoire', () => {
      renderWithProviders(
        <ExpertiseContradictoireForm 
          missionId="1" 
          existingData={null} 
          onSave={jest.fn()} 
        />
      );
      
      // Try to initier without expert name
      fireEvent.click(screen.getByText(/Initier/i));
      
      // Should not call API if validation fails
      const mockedAPI = require('../../api');
      expect(mockedAPI.expertiseContradictoireAPI.initier).not.toHaveBeenCalled();
    });
  });

  describe('Step Indicators', () => {
    test('should show correct step in contradictoire form', () => {
      renderWithProviders(
        <ExpertiseContradictoireForm 
          missionId="1" 
          existingData={null} 
          onSave={jest.fn()} 
        />
      );
      
      expect(screen.getByText(/Initier/i)).toBeInTheDocument();
      expect(screen.queryByText(/Désigner/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Enregistrer/i)).not.toBeInTheDocument();
    });

    test('should show designer step when date demande exists', () => {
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
      
      expect(screen.getByText(/Désigner/i)).toBeInTheDocument();
      expect(screen.queryByText(/Initier/i)).not.toBeInTheDocument();
    });

    test('should show complete step when date designation exists', () => {
      renderWithProviders(
        <ExpertiseContradictoireForm 
          missionId="1" 
          existingData={{ 
            nomExpertAdverse: 'Expert Adverse',
            dateDemande: '2024-01-01',
            dateDesignation: '2024-01-02'
          }} 
          onSave={jest.fn()} 
        />
      );
      
      expect(screen.getByText(/Enregistrer/i)).toBeInTheDocument();
      expect(screen.queryByText(/Initier/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Désigner/i)).not.toBeInTheDocument();
    });
  });
});
