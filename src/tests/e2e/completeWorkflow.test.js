import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import LoginPage from '../../pages/LoginPage';
import DashboardPage from '../../pages/DashboardPage';
import MissionsPage from '../../pages/MissionsPage';
import MissionDetailPage from '../../pages/MissionDetailPage';
import NotesPage from '../../pages/NotesPage';
import { AuthProvider } from '../../context/AuthContext';
import { NotificationProvider } from '../../context/NotificationContext';
import i18n from '../../i18n';

// Mock API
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
  notesHonorairesAPI: {
    getNotes: jest.fn(),
    createNote: jest.fn(),
    updateNote: jest.fn(),
    deleteNote: jest.fn(),
    getNotesByMission: jest.fn(),
  },
}));

const mockUser = {
  id: 'expert-1',
  role: 'expert',
  name: 'Expert Test',
  email: 'expert@test.com',
  token: 'test-token',
};

const mockMissions = [
  {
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
  },
  {
    id: '2',
    referenceSinistre: 'SIN-002',
    numeroMission: 'MIS-002',
    statut: 'ACCEPTEE',
    typeMission: 'EXPERTISE_AUTOMOBILE',
    nomAssure: 'Jane Smith',
    telephoneAssure: '0600000001',
    immatriculation: '789-DEF-012',
    marqueVehicule: 'Peugeot',
    modeleVehicule: '308',
    anneeVehicule: '2021',
    parcours: 'COMPLEXE',
    dateCreation: '2024-01-02T11:00:00',
    dateAffectation: '2024-01-02T12:00:00',
    dateAcceptation: '2024-01-02T14:00:00',
    expertId: 'expert-1',
    expertNom: 'Expert Test',
  },
  {
    id: '3',
    referenceSinistre: 'SIN-003',
    numeroMission: 'MIS-003',
    statut: 'CLOTUREE',
    typeMission: 'EXPERTISE_AUTOMOBILE',
    nomAssure: 'Bob Wilson',
    telephoneAssure: '0600000002',
    immatriculation: '345-GHI-789',
    marqueVehicule: 'Citroën',
    modeleVehicule: 'C3',
    anneeVehicule: '2019',
    parcours: 'CLASSIQUE',
    dateCreation: '2024-01-03T09:00:00',
    dateAffectation: '2024-01-03T10:00:00',
    dateAcceptation: '2024-01-03T11:00:00',
    dateCloture: '2024-01-10T16:00:00',
    expertId: 'expert-1',
    expertNom: 'Expert Test',
  },
];

const mockPhotos = [
  {
    id: 'photo-1',
    nomFichier: 'avant_repair_1.jpg',
    etape: 'AVANT_REPARATION',
    categorie: 'DOMMAGES_AVANT',
    dateUpload: '2024-01-02T09:00:00',
  },
  {
    id: 'photo-2',
    nomFichier: 'avant_repair_2.jpg',
    etape: 'AVANT_REPARATION',
    categorie: 'DOMMAGES_ARRIERE',
    dateUpload: '2024-01-02T09:05:00',
  },
];

const mockDevis = [
  {
    id: 'devis-1',
    typeDevis: 'principal',
    montantPieces: 1200,
    montantPeinture: 600,
    montantMainOeuvre: 900,
    montantTotal: 2700,
    typeOperation: 'REPARATION',
    garage: { id: 'garage-1', nom: 'Garage Test', adresse: '123 Rue Test' },
    statut: 'EN_ATTENTE',
    dateCreation: '2024-01-04T10:00:00',
  },
];

const mockExpertiseAvant = {
  id: 'exp-1',
  dateExpertise: '2024-01-03',
  ville: 'Paris',
  adresse: '123 Rue Test',
  kilometrage: 45000,
  etatVehicule: 'BON_ETAT',
  estimationDommage: 2000,
  reforme: false,
  vvadeCalculee: 8500,
  tauxVvade: 18.5,
  observation: 'Véhicule en bon état général',
  entretienVehicule: 'Entretien régulier suivi',
};

const mockTimelines = [
  {
    id: 'timeline-1',
    etape: 'CREATION',
    dateEtape: '2024-01-02T11:00:00',
    description: 'Mission créée',
    utilisateur: 'System',
    respectDelai: true,
  },
  {
    id: 'timeline-2',
    etape: 'AFFECTATION',
    dateEtape: '2024-01-02T12:00:00',
    description: 'Mission affectée à Expert Test',
    utilisateur: 'Admin',
    respectDelai: true,
  },
  {
    id: 'timeline-3',
    etape: 'ACCEPTATION',
    dateEtape: '2024-01-02T14:00:00',
    description: 'Mission acceptée par Expert Test',
    utilisateur: 'Expert Test',
    respectDelai: true,
  },
];

const mockNotes = [
  {
    id: 'note-1',
    referenceMission: 'SIN-003',
    numeroMission: 'MIS-003',
    dateMission: '2024-01-03',
    parcours: 'CLASSIQUE',
    montant: 1800,
    statut: 'EMISE',
    dateCreation: '2024-01-11T10:00:00',
    observations: 'Note pour expertise classique',
  },
];

const renderWithProviders = (component, user = null) => {
  return render(
    <BrowserRouter>
      <AuthProvider value={{ user, login: jest.fn(), logout: jest.fn() }}>
        <NotificationProvider>
          <I18nextProvider i18n={i18n}>
            {component}
          </I18nextProvider>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Complete Workflow End-to-End Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default mock responses
    const mockedAPI = require('../../api');
    
    // Auth
    mockedAPI.usersAPI.getAll.mockResolvedValue({ data: [mockUser] });
    
    // Missions
    mockedAPI.missionsAPI.getAll.mockResolvedValue({ data: mockMissions });
    mockedAPI.missionsAPI.getMission.mockImplementation((id) => {
      const mission = mockMissions.find(m => m.id === id);
      return Promise.resolve({ data: mission });
    });
    
    // Other APIs
    mockedAPI.photosAPI.getPhotos.mockResolvedValue({ data: mockPhotos });
    mockedAPI.devisAPI.getDevis.mockResolvedValue({ data: mockDevis });
    mockedAPI.documentsAPI.getDocuments.mockResolvedValue({ data: [] });
    mockedAPI.expertiseAvantAPI.getExpertise.mockResolvedValue({ data: mockExpertiseAvant });
    mockedAPI.expertiseContradictoireAPI.getExpertise.mockResolvedValue({ data: null });
    mockedAPI.arbitrageAPI.getArbitrage.mockResolvedValue({ data: null });
    mockedAPI.timelineAPI.getTimelines.mockResolvedValue({ data: mockTimelines });
    mockedAPI.usersAPI.getExperts.mockResolvedValue({ data: [] });
    mockedAPI.facturesReparationAPI.getByMission.mockResolvedValue({ data: [] });
    mockedAPI.garagesAPI.getAll.mockResolvedValue({ data: [] });
    mockedAPI.rapportsAPI.getRapports.mockResolvedValue({ data: [] });
    mockedAPI.notesHonorairesAPI.getNotes.mockResolvedValue({ data: mockNotes });
  });

  describe('Complete Expert Workflow', () => {
    test('should complete full expert workflow from login to mission completion', async () => {
      // Step 1: Login
      renderWithProviders(<LoginPage />);
      
      await waitFor(() => {
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/mot de passe/i)).toBeInTheDocument();
      });
      
      fireEvent.change(screen.getByLabelText(/email/i), { 
        target: { value: 'expert@test.com' } 
      });
      fireEvent.change(screen.getByLabelText(/mot de passe/i), { 
        target: { value: 'password123' } 
      });
      
      fireEvent.click(screen.getByText(/Connexion/i));
      
      // Step 2: Dashboard - Check missions in different baskets
      renderWithProviders(<DashboardPage />, mockUser);
      
      await waitFor(() => {
        expect(screen.getByText(/Nouvelles missions/)).toBeInTheDocument();
        expect(screen.getByText(/Missions non clôturées/)).toBeInTheDocument();
        expect(screen.getByText(/Missions refusées/)).toBeInTheDocument();
        expect(screen.getByText(/Notes d'honoraires/)).toBeInTheDocument();
      });
      
      // Check mission counts
      await waitFor(() => {
        expect(screen.getByText('1')).toBeInTheDocument(); // 1 new mission
      });
      
      // Step 3: Navigate to missions list
      renderWithProviders(<MissionsPage />, mockUser);
      
      await waitFor(() => {
        expect(screen.getByText('SIN-001')).toBeInTheDocument();
        expect(screen.getByText('SIN-002')).toBeInTheDocument();
        expect(screen.getByText('SIN-003')).toBeInTheDocument();
      });
      
      // Step 4: Accept new mission
      renderWithProviders(<MissionDetailPage />, mockUser);
      
      await waitFor(() => {
        expect(screen.getByText('SIN-001')).toBeInTheDocument();
        expect(screen.getByText(/Accepter/i)).toBeInTheDocument();
        expect(screen.getByText(/Refuser/i)).toBeInTheDocument();
      });
      
      // Accept mission
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.accepter.mockResolvedValue({ 
        data: { ...mockMissions[0], statut: 'ACCEPTEE', dateAcceptation: '2024-01-02T14:00:00' } 
      });
      
      fireEvent.click(screen.getByText(/Accepter/i));
      
      await waitFor(() => {
        expect(mockedAPI.missionsAPI.accepter).toHaveBeenCalledWith('1', false);
      });
      
      // Step 5: Upload photos
      await waitFor(() => {
        const photosTab = screen.getByText(/Photos/i);
        fireEvent.click(photosTab);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Importer des photos/i)).toBeInTheDocument();
      });
      
      // Mock photo upload
      mockedAPI.photosAPI.upload.mockResolvedValue({ 
        data: { id: 'new-photo', nomFichier: 'test.jpg' } 
      });
      
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const fileInput = screen.getByLabelText(/choisir des fichiers/i);
      fireEvent.change(fileInput, { target: { files: [file] } });
      
      await waitFor(() => {
        const uploadButton = screen.getByText(/Uploader/i);
        fireEvent.click(uploadButton);
      });
      
      await waitFor(() => {
        expect(mockedAPI.photosAPI.upload).toHaveBeenCalled();
      });
      
      // Step 6: Complete expertise avant
      await waitFor(() => {
        const expertiseTab = screen.getByText(/Dossier expert/i);
        fireEvent.click(expertiseTab);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Expertise Avant Réparation/i)).toBeInTheDocument();
        expect(screen.getByDisplayValue('Paris')).toBeInTheDocument();
      });
      
      // Update expertise
      mockedAPI.expertiseAvantAPI.createOrUpdate.mockResolvedValue({ 
        data: { ...mockExpertiseAvant, observation: 'Updated observation' } 
      });
      
      fireEvent.change(screen.getByLabelText(/observation/i), { 
        target: { value: 'Updated observation' } 
      });
      
      fireEvent.click(screen.getByText(/Enregistrer/i));
      
      await waitFor(() => {
        expect(mockedAPI.expertiseAvantAPI.createOrUpdate).toHaveBeenCalled();
      });
      
      // Step 7: Create and accord devis
      await waitFor(() => {
        const devisTab = screen.getByText(/Devis/i);
        fireEvent.click(devisTab);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Ajouter devis/i)).toBeInTheDocument();
      });
      
      // Create devis
      mockedAPI.devisAPI.createDevis.mockResolvedValue({ 
        data: { id: 'new-devis', montantTotal: 3000 } 
      });
      
      fireEvent.change(screen.getByLabelText(/pièces/i), { target: { value: '1500' } });
      fireEvent.change(screen.getByLabelText(/peinture/i), { target: { value: '800' } });
      fireEvent.change(screen.getByLabelText(/main d'œuvre/i), { target: { value: '700' } });
      
      fireEvent.click(screen.getByText(/Valider/i));
      
      await waitFor(() => {
        expect(mockedAPI.devisAPI.createDevis).toHaveBeenCalled();
      });
      
      // Step 8: View timeline
      await waitFor(() => {
        const timelineTab = screen.getByText(/Timeline/i);
        fireEvent.click(timelineTab);
      });
      
      await waitFor(() => {
        expect(screen.getByText('Mission créée')).toBeInTheDocument();
        expect(screen.getByText('Mission affectée à Expert Test')).toBeInTheDocument();
        expect(screen.getByText('Mission acceptée par Expert Test')).toBeInTheDocument();
      });
      
      // Step 9: Create note d'honoraire for closed mission
      renderWithProviders(<MissionDetailPage />, mockUser);
      
      // Load closed mission
      mockedAPI.missionsAPI.getMission.mockResolvedValue({ data: mockMissions[2] }); // Closed mission
      
      await waitFor(() => {
        expect(screen.getByText('SIN-003')).toBeInTheDocument();
      });
      
      // Check if notes tab is available for closed mission
      const notesTab = screen.queryByText(/Notes d'honoraires/i);
      if (notesTab) {
        fireEvent.click(notesTab);
        
        await waitFor(() => {
          expect(screen.getByText(/Créer une note/i)).toBeInTheDocument();
        });
        
        // Create note
        mockedAPI.notesHonorairesAPI.createNote.mockResolvedValue({
          data: {
            id: 'new-note',
            referenceMission: 'SIN-003',
            montant: 2000,
            statut: 'EMISE',
          }
        });
        
        fireEvent.click(screen.getByText(/Créer une note/i));
        
        await waitFor(() => {
          expect(screen.getByText(/Création note d'honoraire/i)).toBeInTheDocument();
        });
        
        fireEvent.change(screen.getByLabelText(/montant/i), { target: { value: '2000' } });
        fireEvent.click(screen.getByText(/Créer/i));
        
        await waitFor(() => {
          expect(mockedAPI.notesHonorairesAPI.createNote).toHaveBeenCalled();
        });
      }
      
      // Step 10: View notes page
      renderWithProviders(<NotesPage />, mockUser);
      
      await waitFor(() => {
        expect(screen.getByText('SIN-003')).toBeInTheDocument();
        expect(screen.getByText('1800')).toBeInTheDocument();
        expect(screen.getByText('EMISE')).toBeInTheDocument();
      });
    });

    test('should handle mission rejection workflow', async () => {
      // Start with new mission
      renderWithProviders(<MissionDetailPage />, mockUser);
      
      await waitFor(() => {
        expect(screen.getByText('SIN-001')).toBeInTheDocument();
        expect(screen.getByText(/Refuser/i)).toBeInTheDocument();
      });
      
      // Mock refusal
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.refuser.mockResolvedValue({ 
        data: { ...mockMissions[0], statut: 'REFUSEE', motifRefus: 'Mission non adaptée' } 
      });
      
      // Click refuse button
      fireEvent.click(screen.getByText(/Refuser/i));
      
      await waitFor(() => {
        expect(screen.getByText(/motif/i)).toBeInTheDocument();
      });
      
      // Fill motif and confirm
      const motifInput = screen.getByPlaceholderText(/motif/i) || screen.getByRole('textbox');
      fireEvent.change(motifInput, { target: { value: 'Mission non adaptée' } });
      
      const confirmButton = screen.getByText(/Confirmer/i) || screen.getByText(/Refuser/i);
      fireEvent.click(confirmButton);
      
      await waitFor(() => {
        expect(mockedAPI.missionsAPI.refuser).toHaveBeenCalledWith('1', 'Mission non adaptée');
      });
    });

    test('should handle expertise contradictoire workflow', async () => {
      // Start with accepted mission
      renderWithProviders(<MissionDetailPage />, mockUser);
      
      await waitFor(() => {
        const expertiseTab = screen.getByText(/Dossier expert/i);
        fireEvent.click(expertiseTab);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Expertise Contradictoire/i)).toBeInTheDocument();
      });
      
      // Mock expertise contradictoire
      const mockedAPI = require('../../api');
      mockedAPI.expertiseContradictoireAPI.initier.mockResolvedValue({
        data: { dateDemande: '2024-01-05' }
      });
      
      // Initier expertise contradictoire
      fireEvent.change(screen.getByLabelText(/expert adverse/i), { 
        target: { value: 'Expert Adverse' } 
      });
      
      fireEvent.click(screen.getByText(/Initier/i));
      
      await waitFor(() => {
        expect(mockedAPI.expertiseContradictoireAPI.initier).toHaveBeenCalledWith('1', 'Expert Adverse');
      });
    });

    test('should handle VVADE calculation workflow', async () => {
      renderWithProviders(<MissionDetailPage />, mockUser);
      
      await waitFor(() => {
        const expertiseTab = screen.getByText(/Dossier expert/i);
        fireEvent.click(expertiseTab);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/VVADE/i)).toBeInTheDocument();
      });
      
      // Mock VVADE calculation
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
      
      // Open VVADE modal
      fireEvent.click(screen.getByText(/VVADE/i));
      
      await waitFor(() => {
        expect(screen.getByText(/Calculer VVADE/i)).toBeInTheDocument();
      });
      
      // Fill VVADE form
      fireEvent.change(screen.getByPlaceholderText(/valeur du véhicule/i), { target: { value: '15000' } });
      fireEvent.change(screen.getByPlaceholderText(/coût réparation/i), { target: { value: '5000' } });
      fireEvent.change(screen.getByPlaceholderText(/valeur épaves/i), { target: { value: '2000' } });
      
      fireEvent.click(screen.getByText(/Calculer/i));
      
      await waitFor(() => {
        expect(mockedAPI.expertiseAvantAPI.calculerVVADE).toHaveBeenCalledWith('1', {
          valeurVehicule: 15000,
          coutReparation: 5000,
          valeurEpaves: 2000,
        });
      });
    });

    test('should handle search and filtering workflow', async () => {
      renderWithProviders(<MissionsPage />, mockUser);
      
      await waitFor(() => {
        expect(screen.getByText('SIN-001')).toBeInTheDocument();
        expect(screen.getByText('SIN-002')).toBeInTheDocument();
        expect(screen.getByText('SIN-003')).toBeInTheDocument();
      });
      
      // Test search by reference
      const searchInput = screen.getByPlaceholderText(/référence/i) || screen.getByRole('textbox');
      fireEvent.change(searchInput, { target: { value: 'SIN-001' } });
      
      await waitFor(() => {
        expect(screen.getByText('SIN-001')).toBeInTheDocument();
        expect(screen.queryByText('SIN-002')).not.toBeInTheDocument();
        expect(screen.queryByText('SIN-003')).not.toBeInTheDocument();
      });
      
      // Test filter by status
      fireEvent.change(searchInput, { target: { value: '' } }); // Clear search
      
      const statusFilter = screen.getByLabelText(/statut/i) || screen.getByRole('combobox');
      fireEvent.change(statusFilter, { target: { value: 'NOUVELLE' } });
      
      await waitFor(() => {
        expect(screen.getByText('SIN-001')).toBeInTheDocument();
        expect(screen.queryByText('SIN-002')).not.toBeInTheDocument();
        expect(screen.queryByText('SIN-003')).not.toBeInTheDocument();
      });
    });

    test('should handle error scenarios gracefully', async () => {
      // Mock API error
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.getMission.mockRejectedValue({
        response: { status: 500, data: { message: 'Internal Server Error' } }
      });
      
      renderWithProviders(<MissionDetailPage />, mockUser);
      
      await waitFor(() => {
        expect(screen.getByText(/Erreur de chargement/i)).toBeInTheDocument();
      });
    });

    test('should handle offline scenarios', async () => {
      // Mock network error
      const mockedAPI = require('../../api');
      mockedAPI.missionsAPI.getAll.mockRejectedValue(new Error('Network Error'));
      
      renderWithProviders(<MissionsPage />, mockUser);
      
      await waitFor(() => {
        expect(screen.getByText(/Erreur de chargement/i)).toBeInTheDocument();
      });
    });
  });

  describe('Performance and Accessibility', () => {
    test('should load all components within reasonable time', async () => {
      const startTime = performance.now();
      
      renderWithProviders(<DashboardPage />, mockUser);
      
      await waitFor(() => {
        expect(screen.getByText(/Tableau de bord/i)).toBeInTheDocument();
      });
      
      const endTime = performance.now();
      const loadTime = endTime - startTime;
      
      // Should load within 2 seconds
      expect(loadTime).toBeLessThan(2000);
    });

    test('should be accessible with keyboard navigation', async () => {
      renderWithProviders(<MissionDetailPage />, mockUser);
      
      await waitFor(() => {
        const firstButton = screen.getByRole('button');
        firstButton.focus();
        expect(firstButton).toHaveFocus();
      });
      
      // Test tab navigation
      fireEvent.keyDown(document.activeElement, { key: 'Tab' });
      
      await waitFor(() => {
        expect(document.activeElement.tagName).toBe('BUTTON');
      });
    });

    test('should have proper ARIA labels', async () => {
      renderWithProviders(<MissionDetailPage />, mockUser);
      
      await waitFor(() => {
        expect(screen.getByRole('main')).toBeInTheDocument();
        expect(screen.getByRole('navigation')).toBeInTheDocument();
      });
    });
  });
});
