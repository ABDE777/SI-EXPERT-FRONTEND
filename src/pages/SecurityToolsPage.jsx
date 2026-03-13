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
  const { t, i18n } = useTranslation();
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');
  const tf = (key, ar, fr) => {
    const val = t(key);
    if (val && val !== key) return val;
    return langIsAr ? ar : fr;
  };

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
      <div
        style={{
          padding: '18px 20px',
          borderRadius: 14,
          background: 'linear-gradient(135deg, var(--brand) 0%, var(--brand-strong, #2b3bcf) 50%, var(--bg) 100%)',
          color: 'white',
          marginBottom: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.15)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Shield size={22} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>{tf('security_tools.title', 'أدوات الأمان', 'Outils de sécurité')}</h1>
            <p style={{ margin: 0, opacity: 0.9, fontSize: 13 }}>
              {tf('security_tools.subtitle', 'توليد والتحقق من التجزئة بسرعة وأمان.', 'Générez et vérifiez des hashes en toute sécurité.')}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="badge badge-blue" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
            {tf('security_tools.info.bcrypt', 'Bcrypt sécurisé', 'Bcrypt sécurisé')}
          </span>
          <span className="badge badge-purple" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
            {tf('security_tools.info.copy_hint', 'انقر للنسخ', 'Clique pour copier')}
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 24,
        }}
      >
        {/* Section Génération */}
        <div className="card shadow-sm" style={{ padding: 20, background: 'var(--card-bg)', color: 'var(--text)' }}>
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
                {tf('security_tools.generate.password_label', 'كلمة السر الأصلية', 'Mot de passe en clair')}
              </label>
              <input
                type="password"
                className="form-control"
                value={plainPassword}
                onChange={(e) => setPlainPassword(e.target.value)}
                placeholder={tf('security_tools.generate.password_placeholder', 'أدخل كلمة السر', 'Entrez le mot de passe')}
                required
                autoComplete="off"
              />
            </div>

            <div className="form-group mb-4">
              <label className="form-label d-flex justify-content-between">
                {tf('security_tools.generate.cost_factor', 'عامل التكلفة (rounds)', 'Facteur de coût (rounds)')}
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
                  {tf('security_tools.generate.fast', 'أسرع', 'Plus rapide')}
                </small>
                <small className="text-muted">
                  {tf('security_tools.generate.secure', 'أكثر أماناً', 'Plus sûr')}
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
                className="p-2 mb-3 font-mono text-xs break-all border rounded d-flex justify-content-between align-items-center"
                style={{ cursor: 'pointer', background: 'var(--card-bg)', color: 'var(--text)' }}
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
        <div className="card shadow-sm" style={{ padding: 20, background: 'var(--card-bg)', color: 'var(--text)' }}>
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
                {tf('security_tools.verify.password_label', 'كلمة السر', 'Mot de passe')}
              </label>
              <input
                type="password"
                className="form-control"
                value={verifyPassword}
                onChange={(e) => setVerifyPassword(e.target.value)}
                placeholder={tf('security_tools.verify.password_placeholder', 'أدخل كلمة السر à vérifier', 'Entrez le mot de passe à vérifier')}
                required
                autoComplete="off"
              />
            </div>

            <div className="form-group mb-4">
              <label className="form-label">
                {tf('security_tools.verify.hash_label', 'التجزئة (bcrypt)', 'Hash (bcrypt)')}
              </label>
              <textarea
                className="form-control"
                rows="3"
                value={verifyHash}
                onChange={(e) => setVerifyHash(e.target.value)}
                placeholder={tf('security_tools.verify.hash_placeholder', 'ألصق التجزئة هنا', 'Collez le hash ici')}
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
              {tf('security_tools.verify.submit', 'تحقق', 'Vérifier')}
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
                    ? tf('security_tools.verify.match_success', 'الكلمة مطابقة', 'Le mot de passe correspond')
                    : tf('security_tools.verify.match_failure', 'الكلمة غير مطابقة', 'Le mot de passe ne correspond pas')}
                </div>
                <div className="text-sm">{verifyResult.message}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 card shadow-sm" style={{ padding: 20, background: 'var(--card-bg)', color: 'var(--text)' }}>
        <h3 className="mb-3 font-semibold">
          {tf('security_tools.best_practices.title', 'إرشادات سريعة', 'Bonnes pratiques')}
        </h3>
        <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          <Tip title={tf('security_tools.best_practices.bcrypt', 'استعمل Bcrypt', 'Utilise Bcrypt')} icon={<Shield size={16} />} />
          <Tip title={tf('security_tools.best_practices.salt', 'ملح فريد لكل كلمة سر', 'Sel unique par mot de passe')} icon={<Key size={16} />} />
          <Tip title={tf('security_tools.best_practices.cost', 'عامل تكلفة متوازن', 'Facteur de coût équilibré')} icon={<Clock size={16} />} />
          <Tip title={tf('security_tools.best_practices.versions', 'تابع تحديثات الأمان', 'Suivre les mises à jour sécu')} icon={<RefreshCw size={16} />} />
        </div>
      </div>
    </div>
  );
}

function Tip({ title, icon }) {
  return (
    <div
      style={{
        padding: 10,
        borderRadius: 10,
        border: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        background: 'var(--bg)',
        color: 'var(--text)',
      }}
    >
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: 8,
          background: 'var(--bg-muted)',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {icon}
      </div>
      <span style={{ fontSize: 13 }}>{title}</span>
    </div>
  );
}
