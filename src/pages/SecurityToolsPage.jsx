import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { devAPI } from '../api';
import { Shield, Key, CheckCircle2, XCircle, Copy, RefreshCw, Clock } from 'lucide-react';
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
      showSuccess('Hash généré avec succès');
    } catch (err) {
      showError('Erreur lors de la génération du hash');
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
      showError('Erreur lors de la vérification');
      setVerifyResult({ matches: false, message: 'Format de hash invalide ou erreur serveur' });
    } finally {
      setIsVerifying(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showSuccess('Copié dans le presse-papier');
  };

  const getSecurityLevelClass = (level) => {
    switch (level) {
      case 'ÉLEVÉ': return 'text-success';
      case 'MOYEN': return 'text-warning';
      default: return 'text-danger';
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">
          <Shield className="mr-2" /> Outils de Sécurité & Cryptographie
        </h1>
        <p className="text-muted">
          Générez et vérifiez des hashs BCrypt sécurisés selon les standards OWASP.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        
        {/* Section Génération */}
        <div className="card shadow-sm p-4">
          <h2 style={{ fontSize: 18, marginBottom: 20, display: 'flex', alignItems: 'center' }}>
            <Key size={20} className="mr-2 text-primary" /> Génération de Hash BCrypt
          </h2>
          
          <form onSubmit={handleGenerate}>
            <div className="form-group mb-4">
              <label className="form-label">Mot de passe en clair</label>
              <input
                type="text"
                className="form-control"
                value={plainPassword}
                onChange={(e) => setPlainPassword(e.target.value)}
                placeholder="Ex: password123"
                required
              />
            </div>

            <div className="form-group mb-4">
              <label className="form-label d-flex justify-content-between">
                Facteur de coût (Rounds)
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
                <small className="text-muted">Rapide (4)</small>
                <small className="text-muted">Sécurisé (12+)</small>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary w-100" 
              disabled={isHashing || !plainPassword}
            >
              {isHashing ? <RefreshCw className="animate-spin mr-2" size={16} /> : null}
              Générer le Hash
            </button>
          </form>

          {generatedHash && (
            <div className="mt-4 p-3 rounded" style={{ backgroundColor: 'var(--bg-muted)' }}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-sm font-semibold">Résultat :</span>
                <span className={`text-xs font-bold ${getSecurityLevelClass(generatedHash.securityLevel)}`}>
                  NIVEAU : {generatedHash.securityLevel}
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
                <span className="d-flex align-items-center"><Clock size={12} className="mr-1" /> {generatedHash.durationMs}ms</span>
                <span className="d-flex align-items-center"><Shield size={12} className="mr-1" /> {generatedHash.rounds} rounds</span>
              </div>
            </div>
          )}
        </div>

        {/* Section Vérification */}
        <div className="card shadow-sm p-4">
          <h2 style={{ fontSize: 18, marginBottom: 20, display: 'flex', alignItems: 'center' }}>
            <CheckCircle2 size={20} className="mr-2 text-success" /> Vérification de Hash
          </h2>

          <form onSubmit={handleVerify}>
            <div className="form-group mb-4">
              <label className="form-label">Mot de passe à tester</label>
              <input
                type="text"
                className="form-control"
                value={verifyPassword}
                onChange={(e) => setVerifyPassword(e.target.value)}
                placeholder="Entrez le mot de passe original"
                required
              />
            </div>

            <div className="form-group mb-4">
              <label className="form-label">Hash BCrypt ($2a$, $2b$, $2y$)</label>
              <textarea
                className="form-control"
                rows="3"
                value={verifyHash}
                onChange={(e) => setVerifyHash(e.target.value)}
                placeholder="Collez le hash complet ici..."
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-success w-100 text-white" 
              disabled={isVerifying || !verifyPassword || !verifyHash}
            >
              {isVerifying ? <RefreshCw className="animate-spin mr-2" size={16} /> : null}
              Vérifier la Correspondance
            </button>
          </form>

          {verifyResult && (
            <div className={`mt-4 p-3 rounded d-flex align-items-center ${verifyResult.matches ? 'bg-success-light' : 'bg-danger-light'}`}>
              {verifyResult.matches ? (
                <CheckCircle2 className="text-success mr-3" size={24} />
              ) : (
                <XCircle className="text-danger mr-3" size={24} />
              ) }
              <div>
                <div className={`font-bold ${verifyResult.matches ? 'text-success' : 'text-danger'}`}>
                  {verifyResult.matches ? 'MATCH REUSSI' : 'ECHEC DU MATCH'}
                </div>
                <div className="text-sm">{verifyResult.message}</div>
              </div>
            </div>
          )}
        </div>

      </div>

      <div className="mt-5 card shadow-sm p-4">
        <h3 className="mb-3 font-semibold">Bonnes pratiques de stockage de mots de passe</h3>
        <ul className="text-sm text-muted">
          <li><strong>Bcrypt :</strong> Utilise un algorithme de hachage adaptatif (Key Stretching) pour résister aux attaques par force brute.</li>
          <li><strong>Salage :</strong> Bcrypt génère automatiquement un sel unique pour chaque mot de passe, empêchant les attaques par tables arc-en-ciel (Rainbow Tables).</li>
          <li><strong>Facteur de coût :</strong> Un facteur de 12 est actuellement recommandé. Augmenter ce facteur ralentit la vérification pour les attaquants mais consomme plus de CPU sur le serveur.</li>
          <li><strong>Versions :</strong> Les versions $2a, $2b et $2y sont supportées et garantissent la compatibilité avec différents environnements de stockage.</li>
        </ul>
      </div>
    </div>
  );
}
