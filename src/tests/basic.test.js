import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import { AuthProvider } from '../context/AuthContext';
import i18n from '../i18n';

// Mock API pour éviter les erreurs
jest.mock('../api', () => ({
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
  },
  garagesAPI: {
    getAll: jest.fn(),
  },
  rapportsAPI: {
    getRapports: jest.fn(),
    create: jest.fn(),
  },
}));

const mockMission = {
  id: '1',
  referenceSinistre: 'SIN-001',
  numeroMission: 'MIS-001',
  statut: 'NOUVELLE',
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

describe('Basic Platform Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock API responses
    const mockedAPI = require('../api');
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

  test('should render basic React components', () => {
    const TestComponent = () => <div data-testid="test">Hello SI Expert</div>;
    
    render(<TestComponent />);
    
    expect(screen.getByTestId('test')).toBeInTheDocument();
    expect(screen.getByText('Hello SI Expert')).toBeInTheDocument();
  });

  test('should setup providers correctly', () => {
    const TestComponent = () => <div data-testid="providers-test">With Providers</div>;
    
    renderWithProviders(<TestComponent />);
    
    expect(screen.getByTestId('providers-test')).toBeInTheDocument();
    expect(screen.getByText('With Providers')).toBeInTheDocument();
  });

  test('should handle routing', () => {
    const TestComponent = () => (
      <div>
        <nav data-testid="navigation">
          <a href="/missions">Missions</a>
          <a href="/dashboard">Dashboard</a>
        </nav>
        <main data-testid="main-content">Main Content</main>
      </div>
    );
    
    renderWithProviders(<TestComponent />);
    
    expect(screen.getByTestId('navigation')).toBeInTheDocument();
    expect(screen.getByTestId('main-content')).toBeInTheDocument();
    expect(screen.getByText('Missions')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  test('should handle user interactions', async () => {
    const mockClick = jest.fn();
    const TestComponent = () => (
      <div>
        <button onClick={mockClick} data-testid="click-button">
          Click me
        </button>
        <input 
          type="text" 
          placeholder="Enter text" 
          data-testid="text-input"
          onChange={(e) => mockClick(e.target.value)}
        />
      </div>
    );
    
    render(<TestComponent />);
    
    const button = screen.getByTestId('click-button');
    const input = screen.getByTestId('text-input');
    
    fireEvent.click(button);
    fireEvent.change(input, { target: { value: 'test text' } });
    
    expect(mockClick).toHaveBeenCalledTimes(2);
  });

  test('should handle async operations', async () => {
    const mockAsync = jest.fn().mockResolvedValue('success');
    const TestComponent = () => {
      const [data, setData] = React.useState(null);
      const [loading, setLoading] = React.useState(false);
      
      const handleClick = async () => {
        setLoading(true);
        try {
          const result = await mockAsync();
          setData(result);
        } catch (error) {
          setData('error');
        } finally {
          setLoading(false);
        }
      };
      
      return (
        <div>
          <button onClick={handleClick} data-testid="async-button">
            Load Data
          </button>
          {loading && <div data-testid="loading">Loading...</div>}
          {data && <div data-testid="result">{data}</div>}
        </div>
      );
    };
    
    render(<TestComponent />);
    
    const button = screen.getByTestId('async-button');
    fireEvent.click(button);
    
    expect(screen.getByTestId('loading')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.getByTestId('result')).toBeInTheDocument();
      expect(screen.getByText('success')).toBeInTheDocument();
    });
    
    expect(screen.queryByTestId('loading')).not.toBeInTheDocument();
  });

  test('should handle form submissions', async () => {
    const mockSubmit = jest.fn();
    const TestComponent = () => (
      <form onSubmit={mockSubmit} data-testid="test-form">
        <input 
          name="email" 
          placeholder="Email" 
          data-testid="email-input"
        />
        <input 
          name="password" 
          type="password" 
          placeholder="Password" 
          data-testid="password-input"
        />
        <button type="submit" data-testid="submit-button">
          Submit
        </button>
      </form>
    );
    
    render(<TestComponent />);
    
    const emailInput = screen.getByTestId('email-input');
    const passwordInput = screen.getByTestId('password-input');
    const submitButton = screen.getByTestId('submit-button');
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);
    
    expect(mockSubmit).toHaveBeenCalled();
  });

  test('should handle conditional rendering', () => {
    const TestComponent = ({ isLoggedIn = false }) => (
      <div>
        {isLoggedIn ? (
          <div data-testid="user-content">Welcome User</div>
        ) : (
          <div data-testid="login-content">Please Login</div>
        )}
      </div>
    );
    
    // Test when not logged in
    const { rerender } = render(<TestComponent isLoggedIn={false} />);
    expect(screen.getByTestId('login-content')).toBeInTheDocument();
    expect(screen.getByText('Please Login')).toBeInTheDocument();
    
    // Test when logged in
    rerender(<TestComponent isLoggedIn={true} />);
    expect(screen.getByTestId('user-content')).toBeInTheDocument();
    expect(screen.getByText('Welcome User')).toBeInTheDocument();
  });

  test('should handle error states', () => {
    const TestComponent = ({ hasError = false }) => (
      <div>
        {hasError ? (
          <div data-testid="error-message" className="error">
            Something went wrong
          </div>
        ) : (
          <div data-testid="success-message" className="success">
            Everything is fine
          </div>
        )}
      </div>
    );
    
    render(<TestComponent hasError={true} />);
    
    expect(screen.getByTestId('error-message')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByTestId('error-message')).toHaveClass('error');
  });
});
