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
    notificationsAPI
      .getPreferences()
      .then((res) => setPreferences(res.data))
      .catch((err) => showError(t('notifications.preferences.error_load')))
      .finally(() => setLoading(false));
  }, [t]);

  const handleToggle = (key) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await notificationsAPI.updatePreferences(prefs);
      showSuccess(t('notifications.preferences.success'));
    } catch (err) {
      showError(t('notifications.preferences.error_save'));
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="page-loading">
        <span className="loading-spin dark" />
      </div>
    );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{t('notifications.preferences.title')}</h1>
          <p>{t('notifications.preferences.subtitle')}</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 800, margin: '0 auto' }}>
        <form onSubmit={handleSubmit}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('notifications.preferences.table.event')}</th>
                  <th style={{ textAlign: 'center', width: 120 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <Mail size={16} />{' '}
                      {t('notifications.preferences.table.email')}
                    </div>
                  </th>
                  <th style={{ textAlign: 'center', width: 120 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <Smartphone size={16} />{' '}
                      {t('notifications.preferences.table.push')}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div style={{ fontWeight: 500 }}>
                      {t('notifications.preferences.events.new_mission.title')}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {t('notifications.preferences.events.new_mission.desc')}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={prefs.emailNouvelleMission}
                      onChange={() => handleToggle('emailNouvelleMission')}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={prefs.pushNouvelleMission}
                      onChange={() => handleToggle('pushNouvelleMission')}
                    />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div style={{ fontWeight: 500 }}>
                      {t(
                        'notifications.preferences.events.devis_validation.title'
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {t(
                        'notifications.preferences.events.devis_validation.desc'
                      )}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={prefs.emailDevisAValider}
                      onChange={() => handleToggle('emailDevisAValider')}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={prefs.pushDevisAValider}
                      onChange={() => handleToggle('pushDevisAValider')}
                    />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div style={{ fontWeight: 500 }}>
                      {t(
                        'notifications.preferences.events.expert_change.title'
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {t('notifications.preferences.events.expert_change.desc')}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={prefs.emailChangementExpert}
                      onChange={() => handleToggle('emailChangementExpert')}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={prefs.pushChangementExpert}
                      onChange={() => handleToggle('pushChangementExpert')}
                    />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div style={{ fontWeight: 500 }}>
                      {t('notifications.preferences.events.carence.title')}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {t('notifications.preferences.events.carence.desc')}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={prefs.emailCarenceMission}
                      onChange={() => handleToggle('emailCarenceMission')}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={prefs.pushCarenceMission}
                      onChange={() => handleToggle('pushCarenceMission')}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div
            className="card-footer"
            style={{ justifyContent: 'flex-end', padding: '16px 0 0 0' }}
          >
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={18} className="mr-2" />
              {saving
                ? t('notifications.preferences.loading')
                : t('notifications.preferences.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
