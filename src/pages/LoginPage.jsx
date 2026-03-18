import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useKeycloak } from '../context/KeycloakProvider';
import { useTranslation } from 'react-i18next';

export default function LoginPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { initialized, authenticated, login, keycloak } = useKeycloak();
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!initialized) return;

    const lastLogout = sessionStorage.getItem('lastLogout');
    const justLoggedOut =
      lastLogout && Date.now() - parseInt(lastLogout) < 3000;

    if (authenticated) {
      navigate('/dashboard', { replace: true });
      return;
    }

    if (justLoggedOut) {
      // Clear the lastLogout flag after 3 seconds
      setTimeout(() => {
        sessionStorage.removeItem('lastLogout');
      }, 3000);
    }
  }, [initialized, authenticated, login, navigate]);

  const handleLogin = () => {
    setIsLoading(true);
    
    // Use the existing login method from KeycloakProvider
    // This will redirect to Keycloak, but we'll show a modal first
    setShowModal(true);
    
    // Add a small delay to show the modal before redirect
    setTimeout(() => {
      login();
    }, 1000);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setIsLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-bg-blob" />
      <div className="login-card">
        <div className="login-logo-wrap">
          <img src="/image.png" alt="Wafa Assurance" className="login-logo-img" />
        </div>
        <div
          className="login-card-content"
          style={{ 
            justifyContent: 'center', 
            padding: '40px'
          }}
        >
          {!initialized ? (
            <div style={{ textAlign: 'center' }}>
              <div
                className="loading-spin"
                style={{ width: 40, height: 40, margin: '0 auto 20px' }}
              />
              {t('common.loading') || 'Chargement...'}
            </div>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ marginBottom: 8, color: 'var(--text)' }}>
                {t('login.title')}
              </h2>
              <p style={{ marginBottom: 24, color: 'var(--text-muted)' }}>
                {t('login.subtitle')}
              </p>
              
              <button
                className="btn btn-primary"
                onClick={handleLogin}
                disabled={isLoading}
                style={{ 
                  minWidth: 200,
                  padding: '12px 24px',
                  fontSize: 16,
                  fontWeight: 500
                }}
              >
                {isLoading ? (
                  <>
                    <div
                      className="loading-spin"
                      style={{ 
                        width: 16, 
                        height: 16, 
                        marginRight: 8,
                        display: 'inline-block'
                      }}
                    />
                    {t('common.loading') || 'Chargement...'}
                  </>
                ) : (
                  <>
                    <span style={{ marginRight: 8 }}>🔐</span>
                    {t('login.submit')}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal Overlay */}
      {showModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
          onClick={handleModalClose}
        >
          <div
            style={{
              background: 'var(--bg)',
              padding: '32px',
              borderRadius: '12px',
              maxWidth: '400px',
              textAlign: 'center',
              border: '1px solid var(--border)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="loading-spin"
              style={{ 
                width: 40, 
                height: 40, 
                margin: '0 auto 16px',
                borderColor: 'var(--brand)'
              }}
            />
            <h3 style={{ marginBottom: 8, color: 'var(--text)' }}>
              {t('common.loading')}
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
              {t('login.subtitle') || 'Redirection vers la page de connexion...'}
            </p>
            <button
              className="btn btn-outline"
              onClick={handleModalClose}
              style={{ width: '100%' }}
            >
              {t('common.cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}