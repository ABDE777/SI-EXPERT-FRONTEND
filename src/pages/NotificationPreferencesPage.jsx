import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { notificationsAPI } from '../api';
import {
  Bell,
  Mail,
  Smartphone,
  Save,
  Shield,
  CheckCircle,
  AlertCircle,
  Info,
  ArrowRight,
  RefreshCcw,
  Activity,
} from 'lucide-react';
import { showSuccess, showError } from '../components/Notification';

/**
 * NotificationPreferencesPage - Refined UI/UX for Notification Settings
 * Features:
 * - Full i18n support (FR, EN, ES, DE, AR)
 * - Responsive Grid Layout (Mobile-first)
 * - State tracking (Dirty check & Saved status)
 * - Accessibility (ARIA labels, Tab navigation)
 * - Professional Design System (Wafa Assurance Brand)
 */
export default function NotificationPreferencesPage() {
  const { t, i18n } = useTranslation();
  const [prefs, setPreferences] = useState(null);
  const [initialPrefs, setInitialPrefs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  const isRTL = i18n.language === 'ar';

  const fetchPreferences = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationsAPI.getPreferences();
      setPreferences(res.data);
      setInitialPrefs(res.data);
      if (res.data?.updatedAt) {
        setLastSaved(new Date(res.data.updatedAt));
      }
    } catch (err) {
      showError(t('notifications.preferences.error_load'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchPreferences();
  }, [fetchPreferences]);

  const isDirty = useMemo(() => {
    return JSON.stringify(prefs) !== JSON.stringify(initialPrefs);
  }, [prefs, initialPrefs]);

  const activeChannelsCount = useMemo(() => {
    if (!prefs) return 0;
    return Object.keys(prefs)
      .filter((key) => key.startsWith('email') || key.startsWith('push'))
      .filter((key) => prefs[key] === true).length;
  }, [prefs]);

  const handleToggle = (key) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isDirty) return;

    setSaving(true);
    try {
      console.log('Sending preferences update:', prefs);
      const res = await notificationsAPI.updatePreferences(prefs);

      if (res.success) {
        const updatedPrefs = res.data;
        setPreferences(updatedPrefs);
        setInitialPrefs(updatedPrefs);
        if (updatedPrefs?.updatedAt) {
          setLastSaved(new Date(updatedPrefs.updatedAt));
        } else {
          setLastSaved(new Date());
        }
        showSuccess(t('notifications.preferences.success'));
      } else {
        throw new Error(
          res.message || t('notifications.preferences.error_save')
        );
      }
    } catch (err) {
      console.error('Submit error:', err);
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        t('notifications.preferences.error_save');
      showError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !prefs)
    return (
      <div
        className="page-loading"
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '60vh',
        }}
      >
        <RefreshCcw className="loading-spin" size={32} />
      </div>
    );

  const eventRows = [
    { key: 'NouvelleMission', icon: <Bell size={18} /> },
    { key: 'DevisAValider', icon: <Shield size={18} /> },
    { key: 'ChangementExpert', icon: <Activity size={18} /> },
    { key: 'CarenceMission', icon: <AlertCircle size={18} /> },
  ];

  return (
    <div className="page" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
      <style>{`
        .pref-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }
        @media (min-width: 992px) {
          .pref-grid {
            grid-template-columns: 280px 1fr;
          }
        }
        .switch-container {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 22px;
        }
        .switch-input {
          opacity: 0;
          width: 0;
          height: 0;
        }
        .switch-slider {
          position: absolute;
          cursor: pointer;
          top: 0; left: 0; right: 0; bottom: 0;
          background-color: var(--border-strong);
          transition: .3s;
          border-radius: 22px;
        }
        .switch-slider:before {
          position: absolute;
          content: "";
          height: 16px; width: 16px;
          left: 3px; bottom: 3px;
          background-color: #fff;
          transition: .3s;
          border-radius: 50%;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .switch-input:checked + .switch-slider {
          background-color: var(--brand);
        }
        .switch-input:focus + .switch-slider {
          box-shadow: 0 0 0 3px var(--brand-light);
        }
        .switch-input:checked + .switch-slider:before {
          transform: translateX(22px);
        }
        .pref-row {
          transition: background 0.2s;
          border-bottom: 1px solid var(--border);
        }
        .pref-row:hover {
          background: var(--brand-light);
        }
        .stat-card-mini {
          background: var(--surface);
          padding: 16px;
          border-radius: 12px;
          border: 1px solid var(--border);
          box-shadow: var(--shadow-sm);
        }
      `}</style>

      <div className="page-header" style={{ marginBottom: 30 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>
            {t('notifications.preferences.title')}
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
            {t('notifications.preferences.subtitle')}
          </p>
        </div>
      </div>

      <div className="pref-grid">
        {/* Sidebar Stats */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="stat-card-mini">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 12,
                color: 'var(--text-muted)',
              }}
            >
              <Activity size={16} />
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                }}
              >
                {t('notifications.preferences.stats.active_channels')}
              </span>
            </div>
            <div
              style={{ fontSize: 24, fontWeight: 700, color: 'var(--brand)' }}
            >
              {activeChannelsCount}
            </div>
          </div>

          <div className="stat-card-mini">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 12,
                color: 'var(--text-muted)',
              }}
            >
              <RefreshCcw size={16} />
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                }}
              >
                {t('notifications.preferences.stats.last_save')}
              </span>
            </div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>
              {lastSaved
                ? lastSaved.toLocaleString(i18n.language)
                : t('notifications.preferences.stats.never')}
            </div>
          </div>

          {isDirty && (
            <div
              style={{
                background: 'var(--warning-bg)',
                color: 'var(--warning)',
                padding: 12,
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Info size={14} />
              {t('notifications.preferences.stats.modified')}
            </div>
          )}
        </aside>

        {/* Main Form Content */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <form onSubmit={handleSubmit}>
            <div className="table-wrap">
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr
                    style={{
                      background: 'var(--bg)',
                      borderBottom: '2px solid var(--border)',
                    }}
                  >
                    <th
                      scope="col"
                      style={{
                        textAlign: isRTL ? 'right' : 'left',
                        padding: '16px 24px',
                      }}
                    >
                      {t('notifications.preferences.table.event')}
                    </th>
                    <th
                      scope="col"
                      style={{
                        textAlign: 'center',
                        width: 140,
                        padding: '16px 12px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                        }}
                      >
                        <Mail size={16} color="var(--text-muted)" />
                        {t('notifications.preferences.table.email')}
                      </div>
                    </th>
                    <th
                      scope="col"
                      style={{
                        textAlign: 'center',
                        width: 140,
                        padding: '16px 12px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                        }}
                      >
                        <Smartphone size={16} color="var(--text-muted)" />
                        {t('notifications.preferences.table.push')}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {eventRows.map(({ key, icon }) => (
                    <tr key={key} className="pref-row">
                      <td style={{ padding: '20px 24px' }}>
                        <div style={{ display: 'flex', gap: 12 }}>
                          <div style={{ color: 'var(--brand)', marginTop: 2 }}>
                            {icon}
                          </div>
                          <div>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: 14,
                                color: 'var(--text)',
                              }}
                            >
                              {t(
                                `notifications.preferences.events.${
                                  key === 'NouvelleMission'
                                    ? 'new_mission'
                                    : key === 'DevisAValider'
                                      ? 'devis_validation'
                                      : key === 'ChangementExpert'
                                        ? 'expert_change'
                                        : 'carence'
                                }.title`
                              )}
                            </div>
                            <div
                              style={{
                                fontSize: 12,
                                color: 'var(--text-muted)',
                                marginTop: 2,
                              }}
                            >
                              {t(
                                `notifications.preferences.events.${
                                  key === 'NouvelleMission'
                                    ? 'new_mission'
                                    : key === 'DevisAValider'
                                      ? 'devis_validation'
                                      : key === 'ChangementExpert'
                                        ? 'expert_change'
                                        : 'carence'
                                }.desc`
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center', padding: '20px 12px' }}>
                        <label className="switch-container">
                          <input
                            type="checkbox"
                            id={`email-${key}`}
                            name={`email-${key}`}
                            className="switch-input"
                            aria-label={`${t('notifications.preferences.table.email')} - ${key}`}
                            checked={!!prefs[`email${key}`]}
                            onChange={() => handleToggle(`email${key}`)}
                          />
                          <span className="switch-slider"></span>
                        </label>
                      </td>
                      <td style={{ textAlign: 'center', padding: '20px 12px' }}>
                        <label className="switch-container">
                          <input
                            type="checkbox"
                            id={`push-${key}`}
                            name={`push-${key}`}
                            className="switch-input"
                            aria-label={`${t('notifications.preferences.table.push')} - ${key}`}
                            checked={!!prefs[`push${key}`]}
                            onChange={() => handleToggle(`push${key}`)}
                          />
                          <span className="switch-slider"></span>
                        </label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              style={{
                padding: '24px',
                background: 'var(--bg)',
                display: 'flex',
                justifyContent: 'flex-end',
                borderTop: '1px solid var(--border)',
              }}
            >
              <button
                type="submit"
                className={`btn ${isDirty ? 'btn-primary' : 'btn-outline'}`}
                disabled={saving || !isDirty}
                style={{ minWidth: 160, justifyContent: 'center', height: 42 }}
              >
                {saving ? (
                  <RefreshCcw className="loading-spin" size={18} />
                ) : lastSaved && !isDirty ? (
                  <>
                    <CheckCircle size={18} /> {t('common.save')}
                  </>
                ) : (
                  <>
                    <Save size={18} /> {t('notifications.preferences.submit')}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
