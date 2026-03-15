import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { NotificationContainer } from './components/Notification';
import ProtectedRoute, { PagePermissions } from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import MissionsPage from './pages/MissionsPage';
import MissionDetailPage from './pages/MissionDetailPage';
import CreateMissionPage from './pages/CreateMissionPage';
import AnalyticsDashboardPage from './pages/AnalyticsDashboardPage';
import NotesPage from './pages/NotesPage';
import NotificationsPage from './pages/NotificationsPage';
import NotificationPreferencesPage from './pages/NotificationPreferencesPage';
import GarageManagementPage from './pages/GarageManagementPage';
import UserManagementPage from './pages/UserManagementPage';
import SecurityToolsPage from './pages/SecurityToolsPage';
import AccessDeniedPage from './pages/AccessDeniedPage';
import NotFoundPage from './pages/NotFoundPage';
import FacturesReparationPage from './pages/FacturesReparationPage';
import Layout from './components/Layout';
import './index.css';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <NotificationContainer>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/403" element={<AccessDeniedPage />} />
              <Route path="/" element={<Layout />}>
                {/* Protected Routes with Role-Based Access */}
                <Route index element={<Navigate to="/dashboard" replace />} />

                <Route
                  path="dashboard"
                  element={
                    <ProtectedRoute requiredRoles={PagePermissions.DASHBOARD}>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="missions"
                  element={
                    <ProtectedRoute requiredRoles={PagePermissions.MISSIONS}>
                      <MissionsPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="missions/new"
                  element={
                    <ProtectedRoute requiredRoles={PagePermissions.MISSIONS}>
                      <CreateMissionPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="missions/:id"
                  element={
                    <ProtectedRoute requiredRoles={PagePermissions.MISSIONS}>
                      <MissionDetailPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="analytics"
                  element={
                    <ProtectedRoute requiredRoles={['admin', 'gestionnaire']}>
                      <AnalyticsDashboardPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="notes"
                  element={
                    <ProtectedRoute requiredRoles={PagePermissions.NOTES}>
                      <NotesPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="notifications"
                  element={
                    <ProtectedRoute
                      requiredRoles={PagePermissions.NOTIFICATIONS}
                    >
                      <NotificationsPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="notifications/preferences"
                  element={
                    <ProtectedRoute
                      requiredRoles={PagePermissions.NOTIFICATIONS}
                    >
                      <NotificationPreferencesPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="garages"
                  element={
                    <ProtectedRoute requiredRoles={PagePermissions.GARAGES}>
                      <GarageManagementPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="factures-reparation"
                  element={
                    <ProtectedRoute requiredRoles={PagePermissions.MISSIONS}>
                      <FacturesReparationPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="users"
                  element={
                    <ProtectedRoute requiredRoles={PagePermissions.USERS}>
                      <UserManagementPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="security-tools"
                  element={
                    <ProtectedRoute requiredRoles={['admin']}>
                      <SecurityToolsPage />
                    </ProtectedRoute>
                  }
                />

                {/* 404 - Page Not Found for internal routes */}
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Catch-all for any other top-level routes */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </NotificationContainer>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
