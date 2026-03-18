import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useKeycloak } from '../context/KeycloakProvider';
import { useTranslation } from 'react-i18next';
import { AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { initialized, authenticated, login } = useKeycloak();

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (initialized && authenticated) {
      navigate('/dashboard');
    }
  }, [initialized, authenticated, navigate]);

  // Trigger Keycloak login
  useEffect(() => {
    if (initialized && !authenticated) {
      login();
    }
  }, [initialized, authenticated, login]);

  if (!initialized) {
    return (
      <div className="login-page">
        <div className="login-card" style={{ textAlign: 'center', padding: '40px' }}>
          <div className="loading-spin" style={{ width: 40, height: 40, margin: '0 auto 20px' }} />
          <p>{t('login.loading') || 'Chargement de l\'authentification...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-bg-blob" />
      <div className="login-card">
        <div className="login-logo-wrap">
          <img src="/image.png" alt="Wafa Assurance" className="login-logo-img" />
        </div>
        <div className="login-card-content" style={{ justifyContent: 'center', padding: '40px' }}>
          <div style={{ textAlign: 'center' }}>
            <div className="loading-spin" style={{ width: 40, height: 40, margin: '0 auto 20px' }} />
            <p>Redirection vers Keycloak...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
