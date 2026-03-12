import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { devAPI } from '../api';
import {
  Shield,
  Key,
  CheckCircle2,
  XCircle,
  Copy,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { showSuccess, showError } from '../components/Notification';

export default function SecurityToolsPage() {
  const { t } = useTranslation();

  // Hashing state
  const [plainPassword, setPlainPassword] = useState('');
  const [rounds, setRounds] = useState(12);
  const [generatedHash, setGeneratedHash] = useState(null);
  const [isHashing, setIsHashing] = useState(false);

  // Verification state
  const [verifyPassword, setVerifyPassword] = useState('');
  const [verifyHash, setVerifyHash] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!plainPassword) return;
    setIsHashing(true);
    try {
      const res = await devAPI.crypto.generate(plainPassword, rounds);
      setGeneratedHash(res.data);
      showSuccess(t('security_tools.generate.success'));
    } catch (err) {
      showError(t('security_tools.generate.error'));
    } finally {
      setIsHashing(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!verifyPassword || !verifyHash) return;
    setIsVerifying(true);
    try {
      const res = await devAPI.crypto.verify(verifyPassword, verifyHash);
      setVerifyResult(res.data);
    } catch (err) {
      showError(t('security_tools.verify.error'));
      setVerifyResult({
        matches: false,
        message: t('security_tools.verify.invalid_format'),
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showSuccess(t('common.copied') || 'Copié');
  };

  const getSecurityLevelClass = (level) => {
    switch (level) {
      case 'ÉLEVÉ':
      case 'HIGH':
      case 'عالي':
        return 'text-success';
      case 'MOYEN':
      case 'MEDIUM':
      case 'متوسط':
        return 'text-warning';
      default:
        return 'text-danger';
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">
          <Shield className="mr-2" /> {t('security_tools.title')}
        </h1>
        <p className="text-muted">{t('security_tools.subtitle')}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Section Génération */}
        <div className="card shadow-sm p-4">
          <h2
            style={{
              fontSize: 18,
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Key size={20} className="mr-2 text-primary" />{' '}
            {t('security_tools.generate.title')}
          </h2>

          <form onSubmit={handleGenerate}>
            <div className="form-group mb-4">
              <label className="form-label">
                {t('security_tools.generate.password_label')}
              </label>
              <input
                type="text"
                className="form-control"
                value={plainPassword}
                onChange={(e) => setPlainPassword(e.target.value)}
                placeholder={t('security_tools.generate.password_placeholder')}
                required
              />
            </div>

            <div className="form-group mb-4">
              <label className="form-label d-flex justify-content-between">
                {t('security_tools.generate.cost_factor')}
                <span className="badge badge-blue">{rounds}</span>
              </label>
              <input
                type="range"
                className="form-range w-100"
                min="4"
                max="15"
                step="1"
                value={rounds}
                onChange={(e) => setRounds(parseInt(e.target.value))}
              />
              <div className="d-flex justify-content-between mt-1">
                <small className="text-muted">
                  {t('security_tools.generate.fast')}
                </small>
                <small className="text-muted">
                  {t('security_tools.generate.secure')}
                </small>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={isHashing || !plainPassword}
            >
              {isHashing ? (
                <RefreshCw className="animate-spin mr-2" size={16} />
              ) : null}
              {t('security_tools.generate.submit')}
            </button>
          </form>

          {generatedHash && (
            <div
              className="mt-4 p-3 rounded"
              style={{ backgroundColor: 'var(--bg-muted)' }}
            >
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-sm font-semibold">
                  {t('security_tools.generate.result')}
                </span>
                <span
                  className={`text-xs font-bold ${getSecurityLevelClass(generatedHash.securityLevel)}`}
                >
                  {t('security_tools.generate.security_level')}{' '}
                  {generatedHash.securityLevel}
                </span>
              </div>
              <div
                className="p-2 mb-3 font-mono text-xs break-all border rounded bg-white d-flex justify-content-between align-items-center"
                style={{ cursor: 'pointer' }}
                onClick={() => copyToClipboard(generatedHash.hash)}
              >
                <span>{generatedHash.hash}</span>
                <Copy size={14} className="ml-2 text-muted" />
              </div>
              <div className="d-flex gap-4 text-xs text-muted">
                <span className="d-flex align-items-center">
                  <Clock size={12} className="mr-1" />{' '}
                  {generatedHash.durationMs}
                  {t('security_tools.generate.duration')}
                </span>
                <span className="d-flex align-items-center">
                  <Shield size={12} className="mr-1" /> {generatedHash.rounds}{' '}
                  {t('security_tools.generate.rounds')}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Section Vérification */}
        <div className="card shadow-sm p-4">
          <h2
            style={{
              fontSize: 18,
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <CheckCircle2 size={20} className="mr-2 text-success" />{' '}
            {t('security_tools.verify.title')}
          </h2>

          <form onSubmit={handleVerify}>
            <div className="form-group mb-4">
              <label className="form-label">
                {t('security_tools.verify.password_label')}
              </label>
              <input
                type="text"
                className="form-control"
                value={verifyPassword}
                onChange={(e) => setVerifyPassword(e.target.value)}
                placeholder={t('security_tools.verify.password_placeholder')}
                required
              />
            </div>

            <div className="form-group mb-4">
              <label className="form-label">
                {t('security_tools.verify.hash_label')}
              </label>
              <textarea
                className="form-control"
                rows="3"
                value={verifyHash}
                onChange={(e) => setVerifyHash(e.target.value)}
                placeholder={t('security_tools.verify.hash_placeholder')}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-success w-100 text-white"
              disabled={isVerifying || !verifyPassword || !verifyHash}
            >
              {isVerifying ? (
                <RefreshCw className="animate-spin mr-2" size={16} />
              ) : null}
              {t('security_tools.verify.submit')}
            </button>
          </form>

          {verifyResult && (
            <div
              className={`mt-4 p-3 rounded d-flex align-items-center ${verifyResult.matches ? 'bg-success-light' : 'bg-danger-light'}`}
            >
              {verifyResult.matches ? (
                <CheckCircle2 className="text-success mr-3" size={24} />
              ) : (
                <XCircle className="text-danger mr-3" size={24} />
              )}
              <div>
                <div
                  className={`font-bold ${verifyResult.matches ? 'text-success' : 'text-danger'}`}
                >
                  {verifyResult.matches
                    ? t('security_tools.verify.match_success')
                    : t('security_tools.verify.match_failure')}
                </div>
                <div className="text-sm">{verifyResult.message}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 card shadow-sm p-4">
        <h3 className="mb-3 font-semibold">
          {t('security_tools.best_practices.title')}
        </h3>
        <ul className="text-sm text-muted">
          <li>
            <strong>{t('security_tools.best_practices.bcrypt')}</strong>
          </li>
          <li>
            <strong>{t('security_tools.best_practices.salt')}</strong>
          </li>
          <li>
            <strong>{t('security_tools.best_practices.cost')}</strong>
          </li>
          <li>
            <strong>{t('security_tools.best_practices.versions')}</strong>
          </li>
        </ul>
      </div>
    </div>
  );
}
