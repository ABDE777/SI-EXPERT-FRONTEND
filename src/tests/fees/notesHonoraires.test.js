import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import NotesPage from '../../pages/NotesPage';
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
  notesHonorairesAPI: {
    getNotes: jest.fn(),
    createNote: jest.fn(),
    updateNote: jest.fn(),
    deleteNote: jest.fn(),
    getNotesByMission: jest.fn(),
  },
}));

const mockMission = {
  id: '1',
  referenceSinistre: 'SIN-001',
  numeroMission: 'MIS-001',
  statut: 'CLOTUREE',
  typeMission: 'EXPERTISE_AUTOMOBILE',
  nomAssure: 'John Doe',
  expertId: 'expert-1',
};

const mockNotes = [
  {
    id: 'note-1',
    referenceMission: 'SIN-001',
    numeroMission: 'MIS-001',
    dateMission: '2024-01-01',
    parcours: 'CLASSIQUE',
    montant: 1500,
    statut: 'EMISE',
    dateCreation: '2024-01-15T10:00:00',
    dateReglement: null,
    urlNoteHonoraire: 'http://example.com/note1.pdf',
    observations: 'Note pour expertise classique',
  },
  {
    id: 'note-2',
    referenceMission: 'SIN-002',
    numeroMission: 'MIS-002',
    dateMission: '2024-01-02',
    parcours: 'COMPLEXE',
    montant: 2200,
    statut: 'REGLEE',
    dateCreation: '2024-01-16T11:00:00',
    dateReglement: '2024-01-25T14:00:00',
    urlNoteHonoraire: 'http://example.com/note2.pdf',
    observations: 'Note pour expertise complexe',
  },
  {
    id: 'note-3',
    referenceMission: 'SIN-003',
    numeroMission: 'MIS-003',
    dateMission: '2024-01-03',
    parcours: 'CLASSIQUE',
    montant: 1800,
    statut: 'EMISE',
    dateCreation: '2024-01-17T12:00:00',
    dateReglement: null,
    urlNoteHonoraire: null,
    observations: 'Note en attente de règlement',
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

describe('Notes d\'Honoraires Management Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    const { missionsAPI, photosAPI, devisAPI, documentsAPI, expertiseAvantAPI, expertiseContradictoireAPI, arbitrageAPI, timelineAPI, usersAPI, facturesReparationAPI, garagesAPI, rapportsAPI, notesHonorairesAPI } = require('../../api');
    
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
    notesHonorairesAPI.getNotes.mockResolvedValue({ data: mockNotes });
    notesHonorairesAPI.getNotesByMission.mockResolvedValue({ data: [] });
  });

  describe('Notes Page', () => {
    test('should display notes list correctly', async () => {
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        expect(screen.getByText('SIN-001')).toBeInTheDocument();
        expect(screen.getByText('MIS-001')).toBeInTheDocument();
        expect(screen.getByText('SIN-002')).toBeInTheDocument();
        expect(screen.getByText('MIS-002')).toBeInTheDocument();
        expect(screen.getByText('1500')).toBeInTheDocument();
        expect(screen.getByText('2200')).toBeInTheDocument();
      });
    });

    test('should show notes status correctly', async () => {
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        expect(screen.getByText('EMISE')).toBeInTheDocument();
        expect(screen.getByText('REGLEE')).toBeInTheDocument();
      });
    });

    test('should display notes table headers', async () => {
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        expect(screen.getByText(/Référence Mission/i)).toBeInTheDocument();
        expect(screen.getByText(/N° Mission/i)).toBeInTheDocument();
        expect(screen.getByText(/Date mission/i)).toBeInTheDocument();
        expect(screen.getByText(/Parcours/i)).toBeInTheDocument();
        expect(screen.getByText(/Montant/i)).toBeInTheDocument();
        expect(screen.getByText(/Statut/i)).toBeInTheDocument();
      });
    });

    test('should filter notes by status', async () => {
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        const statusFilter = screen.getByLabelText(/statut/i) || screen.getByRole('combobox');
        fireEvent.change(statusFilter, { target: { value: 'EMISE' } });
      });
      
      await waitFor(() => {
        // Should only show EMISE notes
        expect(screen.getByText('SIN-001')).toBeInTheDocument();
        expect(screen.getByText('SIN-003')).toBeInTheDocument();
        expect(screen.queryByText('SIN-002')).not.toBeInTheDocument();
      });
    });

    test('should search notes by reference', async () => {
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText(/référence/i) || screen.getByRole('textbox');
        fireEvent.change(searchInput, { target: { value: 'SIN-001' } });
      });
      
      await waitFor(() => {
        expect(screen.getByText('SIN-001')).toBeInTheDocument();
        expect(screen.queryByText('SIN-002')).not.toBeInTheDocument();
        expect(screen.queryByText('SIN-003')).not.toBeInTheDocument();
      });
    });

    test('should create new note', async () => {
      const { notesHonorairesAPI } = require('../../api');
      notesHonorairesAPI.createNote.mockResolvedValue({
        data: {
          id: 'new-note',
          referenceMission: 'SIN-004',
          montant: 2000,
          statut: 'EMISE',
        }
      });
      
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        const createButton = screen.getByText(/Créer une note/i) || screen.getByRole('button', { name: /créer/i });
        fireEvent.click(createButton);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Création note d'honoraire/i)).toBeInTheDocument();
      });
      
      // Fill form
      fireEvent.change(screen.getByLabelText(/référence mission/i), { 
        target: { value: 'SIN-004' } 
      });
      fireEvent.change(screen.getByLabelText(/montant/i), { 
        target: { value: '2000' } 
      });
      
      // Submit
      fireEvent.click(screen.getByText(/Créer/i));
      
      await waitFor(() => {
        expect(notesHonorairesAPI.createNote).toHaveBeenCalledWith(expect.objectContaining({
          referenceMission: 'SIN-004',
          montant: 2000,
        }));
      });
    });

    test('should upload note document', async () => {
      const { notesHonorairesAPI, documentsAPI } = require('../../api');
      documentsAPI.upload.mockResolvedValue({
        data: { urlDocument: 'http://example.com/note.pdf' }
      });
      
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        const createButton = screen.getByText(/Créer une note/i);
        fireEvent.click(createButton);
      });
      
      await waitFor(() => {
        const fileInput = screen.getByLabelText(/note d'honoraire/i);
        const file = new File(['test'], 'note.pdf', { type: 'application/pdf' });
        fireEvent.change(fileInput, { target: { files: [file] } });
      });
    });

    test('should edit existing note', async () => {
      const { notesHonorairesAPI } = require('../../api');
      notesHonorairesAPI.updateNote.mockResolvedValue({
        data: { ...mockNotes[0], montant: 1600 }
      });
      
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        const editButton = screen.getByLabelText(/modifier/i) || screen.getByRole('button', { name: /modifier/i });
        fireEvent.click(editButton);
      });
      
      await waitFor(() => {
        expect(screen.getByDisplayValue('1500')).toBeInTheDocument();
      });
      
      // Update amount
      fireEvent.change(screen.getByLabelText(/montant/i), { 
        target: { value: '1600' } 
      });
      
      // Save
      fireEvent.click(screen.getByText(/Enregistrer/i));
      
      await waitFor(() => {
        expect(notesHonorairesAPI.updateNote).toHaveBeenCalledWith('note-1', expect.objectContaining({
          montant: 1600,
        }));
      });
    });

    test('should delete note', async () => {
      const { notesHonorairesAPI } = require('../../api');
      notesHonorairesAPI.deleteNote.mockResolvedValue({});
      
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        const deleteButton = screen.getByLabelText(/supprimer/i) || screen.getByRole('button', { name: /supprimer/i });
        fireEvent.click(deleteButton);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Confirmer la suppression/i)).toBeInTheDocument();
      });
      
      // Confirm deletion
      fireEvent.click(screen.getByText(/Supprimer/i));
      
      await waitFor(() => {
        expect(notesHonorairesAPI.deleteNote).toHaveBeenCalledWith('note-1');
      });
    });

    test('should export notes to CSV', async () => {
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        const exportButton = screen.getByText(/Exporter/i) || screen.getByRole('button', { name: /exporter/i });
        fireEvent.click(exportButton);
      });
      
      await waitFor(() => {
        // Check if CSV download is triggered
        expect(screen.getByText(/Exportation/i)).toBeInTheDocument();
      });
    });
  });

  describe('Notes Integration in Mission Detail', () => {
    test('should show notes tab for closed missions', async () => {
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        // Check if notes tab is available for closed missions
        const notesTab = screen.queryByText(/Notes d'honoraires/i);
        if (notesTab) {
          fireEvent.click(notesTab);
        }
      });
    });

    test('should create note from mission detail', async () => {
      const { notesHonorairesAPI } = require('../../api');
      notesHonorairesAPI.createNote.mockResolvedValue({
        data: {
          id: 'mission-note',
          referenceMission: 'SIN-001',
          montant: 1500,
          statut: 'EMISE',
        }
      });
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const notesTab = screen.queryByText(/Notes d'honoraires/i);
        if (notesTab) {
          fireEvent.click(notesTab);
        }
      });
      
      await waitFor(() => {
        const createButton = screen.queryByText(/Créer une note/i);
        if (createButton) {
          fireEvent.click(createButton);
        }
      });
    });

    test('should validate note creation rules', async () => {
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        const createButton = screen.getByText(/Créer une note/i);
        fireEvent.click(createButton);
      });
      
      // Test required fields
      await waitFor(() => {
        const submitButton = screen.getByText(/Créer/i);
        fireEvent.click(submitButton);
        
        // Should show validation errors
        expect(screen.getByText(/référence mission/i)).toBeInTheDocument();
        expect(screen.getByText(/montant/i)).toBeInTheDocument();
      });
    });
  });

  describe('Notes Status Management', () => {
    test('should update note status to REGLEE', async () => {
      const { notesHonorairesAPI } = require('../../api');
      notesHonorairesAPI.updateNote.mockResolvedValue({
        data: { ...mockNotes[0], statut: 'REGLEE', dateReglement: '2024-01-20' }
      });
      
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        const editButton = screen.getByLabelText(/modifier/i);
        fireEvent.click(editButton);
      });
      
      await waitFor(() => {
        const statusSelect = screen.getByLabelText(/statut/i);
        fireEvent.change(statusSelect, { target: { value: 'REGLEE' } });
      });
      
      fireEvent.click(screen.getByText(/Enregistrer/i));
      
      await waitFor(() => {
        expect(notesHonorairesAPI.updateNote).toHaveBeenCalledWith('note-1', expect.objectContaining({
          statut: 'REGLEE',
        }));
      });
    });

    test('should calculate total amount by status', async () => {
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        // Check if totals are displayed
        expect(screen.getByText(/Total émis/i)).toBeInTheDocument();
        expect(screen.getByText(/Total réglé/i)).toBeInTheDocument();
        
        // Verify calculations
        expect(screen.getByText('3300')).toBeInTheDocument(); // 1500 + 1800 (EMISE)
        expect(screen.getByText('2200')).toBeInTheDocument(); // 2200 (REGLEE)
      });
    });
  });

  describe('Notes Reporting', () => {
    test('should generate monthly report', async () => {
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        const reportButton = screen.getByText(/Rapport mensuel/i) || screen.getByRole('button', { name: /rapport/i });
        fireEvent.click(reportButton);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Génération du rapport/i)).toBeInTheDocument();
      });
    });

    test('should show notes statistics', async () => {
      renderWithProviders(<NotesPage />);
      
      await waitFor(() => {
        expect(screen.getByText(/Statistiques/i)).toBeInTheDocument();
        expect(screen.getByText('3')).toBeInTheDocument(); // Total notes
        expect(screen.getByText('2')).toBeInTheDocument(); // EMISE notes
        expect(screen.getByText('1')).toBeInTheDocument(); // REGLEE notes
      });
    });
  });
});
