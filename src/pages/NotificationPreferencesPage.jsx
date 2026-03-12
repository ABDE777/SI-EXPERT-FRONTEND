import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { notificationsAPI } from '../api';
import { Bell, Mail, Smartphone, Save, Shield } from 'lucide-react';
import { showSuccess, showError } from '../components/Notification';

export default function NotificationPreferencesPage() {
  const { t } = useTranslation();
  const [prefs, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    notificationsAPI.getPreferences()
      .then(res => setPreferences(res.data))
      .catch(err => showError('Erreur lors du chargement des préférences'))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = (key) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await notificationsAPI.updatePreferences(prefs);
      showSuccess('Préférences enregistrées avec succès');
    } catch (err) {
      showError('Erreur lors de l\'enregistrement des préférences');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-loading"><span className="loading-spin dark" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Configuration des Notifications</h1>
          <p>Personnalisez comment vous souhaitez être alerté des événements critiques</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 800, margin: '0 auto' }}>
        <form onSubmit={handleSubmit}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Événement</th>
                  <th style={{ textAlign: 'center', width: 120 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      <Mail size={16} /> Email
                    </div>
                  </th>
                  <th style={{ textAlign: 'center', width: 120 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      <Smartphone size={16} /> Push / Web
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div style={{ fontWeight: 500 }}>Nouvelle mission affectée</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Alerté dès qu'une nouvelle mission vous est attribuée</div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input type="checkbox" checked={prefs.emailNouvelleMission} onChange={() => handleToggle('emailNouvelleMission')} />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input type="checkbox" checked={prefs.pushNouvelleMission} onChange={() => handleToggle('pushNouvelleMission')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div style={{ fontWeight: 500 }}>Devis en attente d'accord</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Alerté lorsqu'un garage soumet un devis pour validation</div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input type="checkbox" checked={prefs.emailDevisAValider} onChange={() => handleToggle('emailDevisAValider')} />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input type="checkbox" checked={prefs.pushDevisAValider} onChange={() => handleToggle('pushDevisAValider')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div style={{ fontWeight: 500 }}>Changement d'expert</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Alerté si vous êtes réaffecté à une mission existante</div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input type="checkbox" checked={prefs.emailChangementExpert} onChange={() => handleToggle('emailChangementExpert')} />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input type="checkbox" checked={prefs.pushChangementExpert} onChange={() => handleToggle('pushChangementExpert')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div style={{ fontWeight: 500 }}>Passage en carence</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Alerté lorsqu'une mission dépasse les délais réglementaires</div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input type="checkbox" checked={prefs.emailCarenceMission} onChange={() => handleToggle('emailCarenceMission')} />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input type="checkbox" checked={prefs.pushCarenceMission} onChange={() => handleToggle('pushCarenceMission')} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{ padding: 20, borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <div style={{ marginRight: 'auto', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 13 }}>
              <Shield size={14} /> Vos données sont protégées conformément à la RGPD
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <span className="loading-spin" /> : <><Save size={16} /> Enregistrer les préférences</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
