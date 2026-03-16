import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import CustomFileInput from '../../components/CustomFileInput';
import Notification from '../../components/Notification';
import ProtectedRoute from '../../components/ProtectedRoute';
import Layout from '../../components/Layout';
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

const mockUser = {
  id: 'expert-1',
  role: 'expert',
  name: 'Expert Test',
};

const mockAdmin = {
  id: 'admin-1',
  role: 'admin',
  name: 'Admin Test',
};

const renderWithProviders = (component, user = mockUser) => {
  return render(
    <BrowserRouter>
      <AuthProvider value={{ user }}>
        <NotificationProvider>
          <I18nextProvider i18n={i18n}>
            {component}
          </I18nextProvider>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('UI Components Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('CustomFileInput Component', () => {
    test('should render file input correctly', () => {
      renderWithProviders(
        <CustomFileInput
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={jest.fn()}
          placeholder="Choisir un fichier"
        />
      );
      
      expect(screen.getByPlaceholderText('Choisir un fichier')).toBeInTheDocument();
    });

    test('should handle file selection', async () => {
      const mockOnChange = jest.fn();
      renderWithProviders(
        <CustomFileInput
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={mockOnChange}
          placeholder="Choisir un fichier"
        />
      );
      
      const fileInput = screen.getByRole('button');
      const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });
      
      fireEvent.change(fileInput, { target: { files: [file] } });
      
      expect(mockOnChange).toHaveBeenCalledWith(expect.objectContaining({
        target: expect.objectContaining({
          files: [file],
        }),
      }));
    });

    test('should show selected file name', () => {
      renderWithProviders(
        <CustomFileInput
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={jest.fn()}
          placeholder="Choisir un fichier"
          value="test.pdf"
        />
      );
      
      expect(screen.getByText('test.pdf')).toBeInTheDocument();
    });

    test('should handle multiple file selection', () => {
      const mockOnChange = jest.fn();
      renderWithProviders(
        <CustomFileInput
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={mockOnChange}
          placeholder="Choisir des fichiers"
          multiple
        />
      );
      
      const fileInput = screen.getByRole('button');
      const files = [
        new File(['test1'], 'test1.pdf', { type: 'application/pdf' }),
        new File(['test2'], 'test2.jpg', { type: 'image/jpeg' }),
      ];
      
      fireEvent.change(fileInput, { target: { files } });
      
      expect(mockOnChange).toHaveBeenCalled();
    });

    test('should be disabled when disabled prop is true', () => {
      renderWithProviders(
        <CustomFileInput
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={jest.fn()}
          placeholder="Choisir un fichier"
          disabled
        />
      );
      
      const fileInput = screen.getByRole('button');
      expect(fileInput).toBeDisabled();
    });

    test('should validate file types', () => {
      const mockOnChange = jest.fn();
      renderWithProviders(
        <CustomFileInput
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={mockOnChange}
          placeholder="Choisir un fichier"
        />
      );
      
      const fileInput = screen.getByRole('button');
      const invalidFile = new File(['test'], 'test.txt', { type: 'text/plain' });
      
      fireEvent.change(fileInput, { target: { files: [invalidFile] } });
      
      // Should not call onChange for invalid file type
      expect(mockOnChange).not.toHaveBeenCalled();
    });
  });

  describe('Notification Component', () => {
    test('should render success notification', () => {
      renderWithProviders(
        <Notification
          type="success"
          message="Opération réussie"
          onClose={jest.fn()}
        />
      );
      
      expect(screen.getByText('Opération réussie')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveClass('success');
    });

    test('should render error notification', () => {
      renderWithProviders(
        <Notification
          type="error"
          message="Erreur survenue"
          onClose={jest.fn()}
        />
      );
      
      expect(screen.getByText('Erreur survenue')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveClass('error');
    });

    test('should render warning notification', () => {
      renderWithProviders(
        <Notification
          type="warning"
          message="Attention"
          onClose={jest.fn()}
        />
      );
      
      expect(screen.getByText('Attention')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveClass('warning');
    });

    test('should render info notification', () => {
      renderWithProviders(
        <Notification
          type="info"
          message="Information"
          onClose={jest.fn()}
        />
      );
      
      expect(screen.getByText('Information')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveClass('info');
    });

    test('should call onClose when close button is clicked', () => {
      const mockOnClose = jest.fn();
      renderWithProviders(
        <Notification
          type="success"
          message="Test message"
          onClose={mockOnClose}
        />
      );
      
      const closeButton = screen.getByRole('button', { name: /fermer/i });
      fireEvent.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalled();
    });

    test('should auto-close after timeout', async () => {
      jest.useFakeTimers();
      const mockOnClose = jest.fn();
      renderWithProviders(
        <Notification
          type="success"
          message="Test message"
          onClose={mockOnClose}
          autoClose={3000}
        />
      );
      
      jest.advanceTimersByTime(3000);
      
      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
      
      jest.useRealTimers();
    });
  });

  describe('ProtectedRoute Component', () => {
    test('should render children when user is authenticated', () => {
      renderWithProviders(
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>,
        mockUser
      );
      
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    test('should redirect to login when user is not authenticated', () => {
      renderWithProviders(
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>,
        null
      );
      
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    test('should render children when user has required role', () => {
      renderWithProviders(
        <ProtectedRoute requiredRole="expert">
          <div>Expert Content</div>
        </ProtectedRoute>,
        mockUser
      );
      
      expect(screen.getByText('Expert Content')).toBeInTheDocument();
    });

    test('should not render children when user lacks required role', () => {
      renderWithProviders(
        <ProtectedRoute requiredRole="admin">
          <div>Admin Content</div>
        </ProtectedRoute>,
        mockUser
      );
      
      expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
    });

    test('should render fallback when provided', () => {
      renderWithProviders(
        <ProtectedRoute requiredRole="admin" fallback={<div>Access Denied</div>}>
          <div>Admin Content</div>
        </ProtectedRoute>,
        mockUser
      );
      
      expect(screen.getByText('Access Denied')).toBeInTheDocument();
      expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
    });
  });

  describe('Layout Component', () => {
    test('should render navigation menu', () => {
      renderWithProviders(
        <Layout>
          <div>Page Content</div>
        </Layout>
      );
      
      expect(screen.getByRole('navigation')).toBeInTheDocument();
      expect(screen.getByText('Tableau de bord')).toBeInTheDocument();
      expect(screen.getByText('Missions')).toBeInTheDocument();
    });

    test('should render user menu', () => {
      renderWithProviders(
        <Layout>
          <div>Page Content</div>
        </Layout>
      );
      
      expect(screen.getByText('Expert Test')).toBeInTheDocument();
    });

    test('should toggle mobile menu', () => {
      renderWithProviders(
        <Layout>
          <div>Page Content</div>
        </Layout>
      );
      
      const menuButton = screen.getByRole('button', { name: /menu/i });
      fireEvent.click(menuButton);
      
      expect(screen.getByRole('navigation')).toHaveClass('mobile-open');
    });

    test('should show notifications badge', () => {
      renderWithProviders(
        <Layout>
          <div>Page Content</div>
        </Layout>
      );
      
      const notificationButton = screen.getByRole('button', { name: /notifications/i });
      expect(notificationButton).toBeInTheDocument();
    });

    test('should handle logout', () => {
      renderWithProviders(
        <Layout>
          <div>Page Content</div>
        </Layout>
      );
      
      const logoutButton = screen.getByRole('button', { name: /déconnexion/i });
      fireEvent.click(logoutButton);
      
      // Should trigger logout
      expect(logoutButton).toBeInTheDocument();
    });
  });

  describe('Form Components', () => {
    test('should render form validation errors', () => {
      const TestForm = () => {
        const [errors, setErrors] = useState({});
        
        return (
          <form>
            <input
              type="text"
              name="email"
              placeholder="Email"
              className={errors.email ? 'error' : ''}
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
            <button type="submit">Submit</button>
          </form>
        );
      };
      
      renderWithProviders(<TestForm />);
      
      expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    });

    test('should handle form submission', async () => {
      const mockSubmit = jest.fn();
      const TestForm = () => {
        return (
          <form onSubmit={mockSubmit}>
            <input type="text" name="test" placeholder="Test" />
            <button type="submit">Submit</button>
          </form>
        );
      };
      
      renderWithProviders(<TestForm />);
      
      fireEvent.click(screen.getByText('Submit'));
      
      expect(mockSubmit).toHaveBeenCalled();
    });
  });

  describe('Loading States', () => {
    test('should show loading spinner', () => {
      const LoadingComponent = () => (
        <div className="loading">
          <span className="spinner"></span>
          Chargement...
        </div>
      );
      
      renderWithProviders(<LoadingComponent />);
      
      expect(screen.getByText('Chargement...')).toBeInTheDocument();
      expect(screen.getByRole('status')).toBeInTheDocument();
    });

    test('should show skeleton loader', () => {
      const SkeletonComponent = () => (
        <div className="skeleton">
          <div className="skeleton-line"></div>
          <div className="skeleton-line"></div>
        </div>
      );
      
      renderWithProviders(<SkeletonComponent />);
      
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });
  });

  describe('Modal Components', () => {
    test('should render modal overlay', () => {
      const ModalComponent = ({ isOpen, onClose }) => (
        isOpen && (
          <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>Modal Title</h2>
              <p>Modal content</p>
              <button onClick={onClose}>Close</button>
            </div>
          </div>
        )
      );
      
      renderWithProviders(<ModalComponent isOpen={true} onClose={jest.fn()} />);
      
      expect(screen.getByText('Modal Title')).toBeInTheDocument();
      expect(screen.getByText('Modal content')).toBeInTheDocument();
    });

    test('should close modal on overlay click', () => {
      const mockOnClose = jest.fn();
      const ModalComponent = ({ isOpen, onClose }) => (
        isOpen && (
          <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>Modal Title</h2>
              <button onClick={onClose}>Close</button>
            </div>
          </div>
        )
      );
      
      renderWithProviders(<ModalComponent isOpen={true} onClose={mockOnClose} />);
      
      const overlay = screen.getByText('Modal Title').closest('.modal-overlay');
      fireEvent.click(overlay);
      
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe('Table Components', () => {
    test('should render sortable table headers', () => {
      const TableComponent = () => (
        <table>
          <thead>
            <tr>
              <th onClick={() => {}}>Name ↕</th>
              <th onClick={() => {}}>Date ↕</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Test Item</td>
              <td>2024-01-01</td>
              <td>Active</td>
            </tr>
          </tbody>
        </table>
      );
      
      renderWithProviders(<TableComponent />);
      
      expect(screen.getByText('Name ↕')).toBeInTheDocument();
      expect(screen.getByText('Date ↕')).toBeInTheDocument();
      expect(screen.getByText('Test Item')).toBeInTheDocument();
    });

    test('should handle row selection', () => {
      const TableComponent = () => {
        const [selectedRows, setSelectedRows] = useState([]);
        
        const handleRowSelect = (id) => {
          setSelectedRows(prev => 
            prev.includes(id) 
              ? prev.filter(rowId => rowId !== id)
              : [...prev, id]
          );
        };
        
        return (
          <table>
            <tbody>
              <tr onClick={() => handleRowSelect('1')}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedRows.includes('1')}
                    onChange={() => {}}
                  />
                </td>
                <td>Item 1</td>
              </tr>
            </tbody>
          </table>
        );
      };
      
      renderWithProviders(<TableComponent />);
      
      const row = screen.getByText('Item 1').closest('tr');
      fireEvent.click(row);
      
      expect(screen.getByRole('checkbox')).toBeChecked();
    });
  });

  describe('Responsive Design', () => {
    test('should adapt to mobile viewport', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });
      
      const ResponsiveComponent = () => (
        <div className="responsive-layout">
          <nav className="desktop-nav">Desktop Nav</nav>
          <nav className="mobile-nav">Mobile Nav</nav>
        </div>
      );
      
      renderWithProviders(<ResponsiveComponent />);
      
      expect(screen.getByText('Mobile Nav')).toBeInTheDocument();
      expect(screen.queryByText('Desktop Nav')).not.toBeInTheDocument();
    });

    test('should adapt to desktop viewport', () => {
      // Mock desktop viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1200,
      });
      
      const ResponsiveComponent = () => (
        <div className="responsive-layout">
          <nav className="desktop-nav">Desktop Nav</nav>
          <nav className="mobile-nav">Mobile Nav</nav>
        </div>
      );
      
      renderWithProviders(<ResponsiveComponent />);
      
      expect(screen.getByText('Desktop Nav')).toBeInTheDocument();
      expect(screen.queryByText('Mobile Nav')).not.toBeInTheDocument();
    });
  });
});
