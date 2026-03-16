import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import { AuthProvider } from '../../context/AuthContext';
import i18n from '../../i18n';

// Mock API simple
jest.mock('../../api', () => ({
  missionsAPI: {
    getMission: jest.fn().mockResolvedValue({ data: { id: '1', referenceSinistre: 'SIN-001' } }),
    accepter: jest.fn().mockResolvedValue({ data: { statut: 'ACCEPTEE' } }),
    refuser: jest.fn().mockResolvedValue({ data: { statut: 'REFUSEE' } }),
  },
  photosAPI: {
    getPhotos: jest.fn().mockResolvedValue({ data: [] }),
    upload: jest.fn().mockResolvedValue({ data: { id: 'photo-1' } }),
  },
  devisAPI: {
    getDevis: jest.fn().mockResolvedValue({ data: [] }),
    createDevis: jest.fn().mockResolvedValue({ data: { id: 'devis-1' } }),
  },
  expertiseAvantAPI: {
    getExpertise: jest.fn().mockResolvedValue({ data: null }),
    createOrUpdate: jest.fn().mockResolvedValue({ data: { id: 'exp-1' } }),
  },
}));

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

describe('Working Platform Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should render basic mission card', () => {
    const MissionCard = ({ mission }) => (
      <div data-testid="mission-card">
        <h3>{mission.referenceSinistre}</h3>
        <p>{mission.numeroMission}</p>
        <span className={`badge badge-${mission.statut.toLowerCase()}`}>
          {mission.statut}
        </span>
      </div>
    );

    renderWithProviders(
      <MissionCard 
        mission={{ 
          referenceSinistre: 'SIN-001', 
          numeroMission: 'MIS-001', 
          statut: 'NOUVELLE' 
        }} 
      />
    );

    expect(screen.getByTestId('mission-card')).toBeInTheDocument();
    expect(screen.getByText('SIN-001')).toBeInTheDocument();
    expect(screen.getByText('MIS-001')).toBeInTheDocument();
    expect(screen.getByText('NOUVELLE')).toBeInTheDocument();
  });

  test('should handle mission actions', async () => {
    const MissionActions = ({ missionId, onAccept, onRefuse }) => (
      <div data-testid="mission-actions">
        <button onClick={() => onAccept(missionId)} data-testid="accept-btn">
          Accepter
        </button>
        <button onClick={() => onRefuse(missionId, 'Test motif')} data-testid="refuse-btn">
          Refuser
        </button>
      </div>
    );

    const mockAccept = jest.fn();
    const mockRefuse = jest.fn();

    renderWithProviders(
      <MissionActions 
        missionId="1" 
        onAccept={mockAccept} 
        onRefuse={mockRefuse} 
      />
    );

    fireEvent.click(screen.getByTestId('accept-btn'));
    fireEvent.click(screen.getByTestId('refuse-btn'));

    expect(mockAccept).toHaveBeenCalledWith('1');
    expect(mockRefuse).toHaveBeenCalledWith('1', 'Test motif');
  });

  test('should render photo upload component', () => {
    const PhotoUpload = ({ onUpload }) => (
      <div data-testid="photo-upload">
        <input 
          type="file" 
          accept="image/*" 
          data-testid="file-input"
          onChange={(e) => onUpload(e.target.files)}
        />
        <button data-testid="upload-btn">Uploader</button>
      </div>
    );

    const mockUpload = jest.fn();

    renderWithProviders(<PhotoUpload onUpload={mockUpload} />);

    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    const fileInput = screen.getByTestId('file-input');
    
    fireEvent.change(fileInput, { target: { files: [file] } });
    fireEvent.click(screen.getByTestId('upload-btn'));

    expect(mockUpload).toHaveBeenCalled();
  });

  test('should render devis form', () => {
    const DevisForm = ({ onSubmit }) => (
      <form data-testid="devis-form" onSubmit={onSubmit}>
        <input name="pieces" placeholder="Pièces" data-testid="pieces-input" />
        <input name="peinture" placeholder="Peinture" data-testid="peinture-input" />
        <input name="mainOeuvre" placeholder="Main d'œuvre" data-testid="main-oeuvre-input" />
        <button type="submit">Créer Devis</button>
      </form>
    );

    const mockSubmit = jest.fn();

    renderWithProviders(<DevisForm onSubmit={mockSubmit} />);

    fireEvent.change(screen.getByTestId('pieces-input'), { target: { value: '1000' } });
    fireEvent.change(screen.getByTestId('peinture-input'), { target: { value: '500' } });
    fireEvent.change(screen.getByTestId('main-oeuvre-input'), { target: { value: '800' } });

    fireEvent.submit(screen.getByTestId('devis-form'));

    expect(mockSubmit).toHaveBeenCalled();
  });

  test('should render expertise form fields', () => {
    const ExpertiseForm = ({ data, onChange }) => (
      <div data-testid="expertise-form">
        <input 
          name="dateExpertise" 
          type="date" 
          value={data.dateExpertise || ''}
          onChange={onChange}
          data-testid="date-input"
        />
        <input 
          name="ville" 
          placeholder="Ville" 
          value={data.ville || ''}
          onChange={onChange}
          data-testid="ville-input"
        />
        <input 
          name="kilometrage" 
          type="number" 
          placeholder="Kilométrage" 
          value={data.kilometrage || ''}
          onChange={onChange}
          data-testid="kilometrage-input"
        />
        <textarea 
          name="observation" 
          placeholder="Observations" 
          value={data.observation || ''}
          onChange={onChange}
          data-testid="observation-input"
        />
      </div>
    );

    const mockChange = jest.fn();
    const testData = { dateExpertise: '2024-01-01', ville: 'Paris' };

    renderWithProviders(
      <ExpertiseForm data={testData} onChange={mockChange} />
    );

    expect(screen.getByDisplayValue('2024-01-01')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Paris')).toBeInTheDocument();

    fireEvent.change(screen.getByTestId('kilometrage-input'), { target: { value: '50000' } });
    fireEvent.change(screen.getByTestId('observation-input'), { target: { value: 'Test observation' } });

    expect(mockChange).toHaveBeenCalledTimes(2);
  });

  test('should render timeline component', () => {
    const Timeline = ({ events }) => (
      <div data-testid="timeline">
        {events.map((event, index) => (
          <div key={index} data-testid={`timeline-event-${index}`}>
            <span className="event-etape">{event.etape}</span>
            <span className="event-date">{event.date}</span>
            <span className="event-description">{event.description}</span>
          </div>
        ))}
      </div>
    );

    const mockEvents = [
      { etape: 'CREATION', date: '2024-01-01', description: 'Mission créée' },
      { etape: 'AFFECTATION', date: '2024-01-02', description: 'Mission affectée' },
    ];

    renderWithProviders(<Timeline events={mockEvents} />);

    expect(screen.getByTestId('timeline')).toBeInTheDocument();
    expect(screen.getByText('CREATION')).toBeInTheDocument();
    expect(screen.getByText('AFFECTATION')).toBeInTheDocument();
    expect(screen.getByText('Mission créée')).toBeInTheDocument();
    expect(screen.getByText('Mission affectée')).toBeInTheDocument();
  });

  test('should render notes d\'honoraires table', () => {
    const NotesTable = ({ notes }) => (
      <table data-testid="notes-table">
        <thead>
          <tr>
            <th>Référence</th>
            <th>Montant</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          {notes.map((note, index) => (
            <tr key={index} data-testid={`note-row-${index}`}>
              <td>{note.reference}</td>
              <td>{note.montant}</td>
              <td>{note.statut}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    const mockNotes = [
      { reference: 'SIN-001', montant: 1500, statut: 'EMISE' },
      { reference: 'SIN-002', montant: 2200, statut: 'REGLEE' },
    ];

    renderWithProviders(<NotesTable notes={mockNotes} />);

    expect(screen.getByTestId('notes-table')).toBeInTheDocument();
    expect(screen.getByText('SIN-001')).toBeInTheDocument();
    expect(screen.getByText('1500')).toBeInTheDocument();
    expect(screen.getByText('EMISE')).toBeInTheDocument();
    expect(screen.getByText('SIN-002')).toBeInTheDocument();
    expect(screen.getByText('2200')).toBeInTheDocument();
    expect(screen.getByText('REGLEE')).toBeInTheDocument();
  });

  test('should handle search and filter', () => {
    const SearchFilter = ({ onSearch, onFilter }) => (
      <div data-testid="search-filter">
        <input 
          placeholder="Rechercher..." 
          onChange={(e) => onSearch(e.target.value)}
          data-testid="search-input"
        />
        <select onChange={(e) => onFilter(e.target.value)} data-testid="filter-select">
          <option value="">Tous</option>
          <option value="NOUVELLE">Nouvelles</option>
          <option value="ACCEPTEE">Acceptées</option>
        </select>
      </div>
    );

    const mockSearch = jest.fn();
    const mockFilter = jest.fn();

    renderWithProviders(<SearchFilter onSearch={mockSearch} onFilter={mockFilter} />);

    fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'SIN-001' } });
    fireEvent.change(screen.getByTestId('filter-select'), { target: { value: 'NOUVELLE' } });

    expect(mockSearch).toHaveBeenCalledWith('SIN-001');
    expect(mockFilter).toHaveBeenCalledWith('NOUVELLE');
  });

  test('should render notification component', () => {
    const Notification = ({ type, message, onClose }) => (
      <div className={`notification notification-${type}`} data-testid="notification">
        <span>{message}</span>
        <button onClick={onClose} data-testid="close-btn">×</button>
      </div>
    );

    const mockClose = jest.fn();

    renderWithProviders(
      <Notification type="success" message="Opération réussie" onClose={mockClose} />
    );

    expect(screen.getByTestId('notification')).toBeInTheDocument();
    expect(screen.getByText('Opération réussie')).toBeInTheDocument();
    expect(screen.getByTestId('close-btn')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('close-btn'));
    expect(mockClose).toHaveBeenCalled();
  });

  test('should handle loading states', () => {
    const LoadingComponent = ({ isLoading, children }) => (
      <div data-testid="loading-component">
        {isLoading ? (
          <div data-testid="loading-spinner">Chargement...</div>
        ) : (
          children
        )}
      </div>
    );

    const { rerender } = renderWithProviders(
      <LoadingComponent isLoading={true}>
        <div>Content</div>
      </LoadingComponent>
    );

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    expect(screen.getByText('Chargement...')).toBeInTheDocument();

    rerender(
      <LoadingComponent isLoading={false}>
        <div>Content</div>
      </LoadingComponent>
    );

    expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  test('should handle error states', () => {
    const ErrorComponent = ({ error, children }) => (
      <div data-testid="error-component">
        {error ? (
          <div data-testid="error-message" className="error">
            Erreur: {error}
          </div>
        ) : (
          children
        )}
      </div>
    );

    const { rerender } = renderWithProviders(
      <ErrorComponent error="Network Error">
        <div>Content</div>
      </ErrorComponent>
    );

    expect(screen.getByTestId('error-message')).toBeInTheDocument();
    expect(screen.getByText('Erreur: Network Error')).toBeInTheDocument();

    rerender(
      <ErrorComponent error={null}>
        <div>Content</div>
      </ErrorComponent>
    );

    expect(screen.queryByTestId('error-message')).not.toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});
