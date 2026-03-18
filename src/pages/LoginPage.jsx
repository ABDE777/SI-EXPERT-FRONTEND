import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, selectAuthLoading, selectAuthError, clearError } from '../store/slices/authSlice';
import { useTranslation } from 'react-i18next';
import { AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const loading = useSelector(selectAuthLoading);
  const reduxError = useSelector(selectAuthError);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Sync redux error to local error state
  if (reduxError && error !== reduxError) {
    setError(reduxError);
    dispatch(clearError());
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError(t('login.error_empty')); return; }
    
    const resultAction = await dispatch(loginUser({ email, password }));
    if (loginUser.fulfilled.match(resultAction)) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg-blob" />

      <div className="login-card">
        {/* Top logo strip */}
        <div className="login-logo-wrap">
          <img src="/image.png" alt="Wafa Assurance" className="login-logo-img" />
        </div>

        <div className="login-card-content">
          {/* Left info panel */}
          <div className="login-info">
            <h2>{t('login.panel_title')}</h2>
            <p>{t('login.panel_desc')}</p>
            <ul className="login-features">
              <li><span className="check">✓</span>{t('login.feat1')}</li>
              <li><span className="check">✓</span>{t('login.feat2')}</li>
              <li><span className="check">✓</span>{t('login.feat3')}</li>
              <li><span className="check">✓</span>{t('login.feat4')}</li>
            </ul>
          </div>

          <div className="login-divider" />

          {/* Right form panel */}
          <div className="login-form-panel">
            <h3>{t('login.title')}</h3>
            <p className="login-form-sub">{t('login.subtitle')}</p>

            {error && (
              <div className="error-msg">
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">{t('login.email')}</label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  placeholder="expert@siexpert.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('login.password')}</label>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
              <button
                type="submit"
                id="login-btn"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: '100%', justifyContent: 'center', padding: '11px' }}
              >
                {loading
                  ? <span className="loading-spin" style={{ width: 18, height: 18, borderWidth: 2 }} />
                  : t('login.submit')}
              </button>
            </form>

            <div className="login-form-footer">
              <p>{t('login.footer')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
