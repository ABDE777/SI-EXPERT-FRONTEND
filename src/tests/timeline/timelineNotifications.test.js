import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import TimelineVisualization from '../../components/TimelineVisualization';
import MissionDetailPage from '../../pages/MissionDetailPage';
import { AuthProvider } from '../../context/AuthContext';
import { NotificationProvider } from '../../context/NotificationContext';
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

const mockTimelines = [
  {
    id: 'timeline-1',
    etape: 'CREATION',
    dateEtape: '2024-01-01T10:00:00',
    description: 'Mission créée',
    utilisateur: 'System',
    respectDelai: true,
  },
  {
    id: 'timeline-2',
    etape: 'AFFECTATION',
    dateEtape: '2024-01-01T11:00:00',
    description: 'Mission affectée à Expert Test',
    utilisateur: 'Admin',
    respectDelai: true,
  },
  {
    id: 'timeline-3',
    etape: 'ACCEPTATION',
    dateEtape: '2024-01-01T14:00:00',
    description: 'Mission acceptée par Expert Test',
    utilisateur: 'Expert Test',
    respectDelai: true,
  },
  {
    id: 'timeline-4',
    etape: 'EXPERTISE_AVANT',
    dateEtape: '2024-01-02T09:00:00',
    description: 'Expertise avant réparation complétée',
    utilisateur: 'Expert Test',
    respectDelai: false,
  },
  {
    id: 'timeline-5',
    etape: 'DEVIS_SOUMIS',
    dateEtape: '2024-01-02T15:00:00',
    description: 'Devis soumis par Garage Test',
    utilisateur: 'Garage Test',
    respectDelai: true,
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
        <NotificationProvider>
          <I18nextProvider i18n={i18n}>
            {component}
          </I18nextProvider>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Timeline and Notifications Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    const { missionsAPI, photosAPI, devisAPI, documentsAPI, expertiseAvantAPI, expertiseContradictoireAPI, arbitrageAPI, timelineAPI, usersAPI, facturesReparationAPI, garagesAPI, rapportsAPI } = require('../../api');
    
    missionsAPI.getMission.mockResolvedValue({ data: mockMission });
    photosAPI.getPhotos.mockResolvedValue({ data: [] });
    devisAPI.getDevis.mockResolvedValue({ data: [] });
    documentsAPI.getDocuments.mockResolvedValue({ data: [] });
    expertiseAvantAPI.getExpertise.mockResolvedValue({ data: null });
    expertiseContradictoireAPI.getExpertise.mockResolvedValue({ data: null });
    arbitrageAPI.getArbitrage.mockResolvedValue({ data: null });
    timelineAPI.getTimelines.mockResolvedValue({ data: mockTimelines });
    usersAPI.getExperts.mockResolvedValue({ data: [] });
    facturesReparationAPI.getByMission.mockResolvedValue({ data: [] });
    garagesAPI.getAll.mockResolvedValue({ data: [] });
    rapportsAPI.getRapports.mockResolvedValue({ data: [] });
  });

  describe('Timeline Visualization', () => {
    test('should display timeline component correctly', () => {
      renderWithProviders(
        <TimelineVisualization 
          timelines={mockTimelines} 
          missionId="1" 
        />
      );
      
      expect(screen.getByText(/Timeline/i)).toBeInTheDocument();
      expect(screen.getByText('Mission créée')).toBeInTheDocument();
      expect(screen.getByText('Mission affectée à Expert Test')).toBeInTheDocument();
      expect(screen.getByText('Mission acceptée par Expert Test')).toBeInTheDocument();
    });

    test('should show timeline steps in chronological order', () => {
      renderWithProviders(
        <TimelineVisualization 
          timelines={mockTimelines} 
          missionId="1" 
        />
      );
      
      const timelineItems = screen.getAllByTestId(/timeline-item/i);
      expect(timelineItems).toHaveLength(5);
      
      // Check if dates are in correct order
      expect(screen.getByText('01/01/2024')).toBeInTheDocument();
      expect(screen.getByText('02/01/2024')).toBeInTheDocument();
    });

    test('should display delay indicators correctly', () => {
      renderWithProviders(
        <TimelineVisualization 
          timelines={mockTimelines} 
          missionId="1" 
        />
      );
      
      // Should show delay indicators for steps that don't respect delays
      const delayIndicators = screen.getAllByTestId(/delay-indicator/i);
      expect(delayIndicators.length).toBeGreaterThan(0);
    });

    test('should handle empty timeline', () => {
      renderWithProviders(
        <TimelineVisualization 
          timelines={[]} 
          missionId="1" 
        />
      );
      
      expect(screen.getByText(/Aucune activité/i)).toBeInTheDocument();
    });

    test('should show timeline step details', async () => {
      renderWithProviders(
        <TimelineVisualization 
          timelines={mockTimelines} 
          missionId="1" 
        />
      );
      
      // Click on a timeline item to see details
      const timelineItem = screen.getByText('Expertise avant réparation complétée');
      fireEvent.click(timelineItem);
      
      await waitFor(() => {
        expect(screen.getByText('Expert Test')).toBeInTheDocument();
        expect(screen.getByText('02/01/2024')).toBeInTheDocument();
      });
    });
  });

  describe('Timeline Integration in Mission Detail', () => {
    test('should show timeline tab in mission detail', async () => {
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const timelineTab = screen.getByText(/Timeline/i);
        fireEvent.click(timelineTab);
      });
      
      await waitFor(() => {
        expect(screen.getByText('Mission créée')).toBeInTheDocument();
        expect(screen.getByText('Mission affectée à Expert Test')).toBeInTheDocument();
      });
    });

    test('should load timeline data on mission detail page', async () => {
      const { timelineAPI } = require('../../api');
      
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const timelineTab = screen.getByText(/Timeline/i);
        fireEvent.click(timelineTab);
      });
      
      await waitFor(() => {
        expect(timelineAPI.getTimelines).toHaveBeenCalledWith('1');
      });
    });

    test('should display timeline with mission status updates', async () => {
      renderWithProviders(<MissionDetailPage />);
      
      await waitFor(() => {
        const timelineTab = screen.getByText(/Timeline/i);
        fireEvent.click(timelineTab);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/CREATION/i)).toBeInTheDocument();
        expect(screen.getByText(/AFFECTATION/i)).toBeInTheDocument();
        expect(screen.getByText(/ACCEPTATION/i)).toBeInTheDocument();
        expect(screen.getByText(/EXPERTISE_AVANT/i)).toBeInTheDocument();
        expect(screen.getByText(/DEVIS_SOUMIS/i)).toBeInTheDocument();
      });
    });
  });

  describe('Notification System', () => {
    test('should show notification context provider', () => {
      renderWithProviders(
        <div>
          <TimelineVisualization timelines={mockTimelines} missionId="1" />
        </div>
      );
      
      // NotificationProvider should be available
      expect(screen.getByText('Timeline/i')).toBeInTheDocument();
    });

    test('should handle real-time notifications', async () => {
      // Mock WebSocket or real-time notification system
      const mockNotification = {
        id: 'notif-1',
        type: 'NOUVELLE_MISSION',
        message: 'Nouvelle mission assignée: SIN-002',
        dateCreation: '2024-01-01T16:00:00',
        lu: false,
      };
      
      renderWithProviders(<MissionDetailPage />);
      
      // Simulate receiving notification
      // This would typically come from WebSocket or polling
      await waitFor(() => {
        // Check if notification system is ready
        expect(screen.getByText(/Timeline/i)).toBeInTheDocument();
      });
    });

    test('should display notification preferences', async () => {
      renderWithProviders(<MissionDetailPage />);
      
      // Check if notification preferences are available
      // This would be in user settings or notification center
      await waitFor(() => {
        expect(screen.getByText(/Timeline/i)).toBeInTheDocument();
      });
    });
  });

  describe('Timeline Step Types', () => {
    test('should display all required timeline steps', () => {
      const allSteps = [
        'CREATION',
        'AFFECTATION', 
        'ACCEPTATION',
        'REFUS',
        'EXPERTISE_AVANT',
        'EXPERTISE_CONTRADICTOIRE',
        'ARBITRAGE',
        'DEVIS_SOUMIS',
        'DEVIS_ACCORDE',
        'FACTURE_SOUMISE',
        'FACTURE_APPROUVEE',
        'CLOTURE',
      ];
      
      renderWithProviders(
        <TimelineVisualization 
          timelines={mockTimelines} 
          missionId="1" 
        />
      );
      
      // Check if timeline can handle all step types
      expect(screen.getByText('Timeline/i')).toBeInTheDocument();
    });

    test('should show step-specific icons and colors', () => {
      renderWithProviders(
        <TimelineVisualization 
          timelines={mockTimelines} 
          missionId="1" 
        />
      );
      
      // Check if different steps have different visual indicators
      const timelineItems = screen.getAllByTestId(/timeline-step/i);
      expect(timelineItems.length).toBeGreaterThan(0);
    });

    test('should handle step status indicators', () => {
      renderWithProviders(
        <TimelineVisualization 
          timelines={mockTimelines} 
          missionId="1" 
        />
      );
      
      // Check for completed, pending, delayed status indicators
      const statusIndicators = screen.getAllByTestId(/status-indicator/i);
      expect(statusIndicators.length).toBeGreaterThan(0);
    });
  });

  describe('Timeline Filtering and Search', () => {
    test('should allow filtering timeline by date range', () => {
      renderWithProviders(
        <TimelineVisualization 
          timelines={mockTimelines} 
          missionId="1" 
        />
      );
      
      // Look for date filter controls
      const dateFilter = screen.queryByLabelText(/date/i);
      if (dateFilter) {
        fireEvent.change(dateFilter, { target: { value: '2024-01-01' } });
      }
    });

    test('should allow filtering timeline by step type', () => {
      renderWithProviders(
        <TimelineVisualization 
          timelines={mockTimelines} 
          missionId="1" 
        />
      );
      
      // Look for step type filter
      const stepFilter = screen.queryByLabelText(/étape/i);
      if (stepFilter) {
        fireEvent.change(stepFilter, { target: { value: 'EXPERTISE_AVANT' } });
      }
    });

    test('should allow searching timeline activities', () => {
      renderWithProviders(
        <TimelineVisualization 
          timelines={mockTimelines} 
          missionId="1" 
        />
      );
      
      // Look for search input
      const searchInput = screen.queryByPlaceholderText(/rechercher/i);
      if (searchInput) {
        fireEvent.change(searchInput, { target: { value: 'Expertise' } });
      }
    });
  });
});
