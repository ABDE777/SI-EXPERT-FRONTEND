import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { missionsAPI, notesAPI, notificationsAPI } from '../api';
import {
  Inbox,
  Settings,
  AlertTriangle,
  Ban,
  Receipt,
  ClipboardList,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Bell,
} from 'lucide-react';
import { showError } from '../components/Notification';

export default function DashboardPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [corbeilles, setCorbeilles] = useState({
    nouvelles: 0,
    nonCloturees: 0,
    refusees: 0,
    enCarence: 0,
  });
  const [bucketData, setBucketData] = useState({
    nouvelles: [],
    nonCloturees: [],
    refusees: [],
    enCarence: [],
  });
  const [selectedBucket, setSelectedBucket] = useState('nouvelles');
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notesStats, setNotesStats] = useState({
    total: 0,
    emises: 0,
    reglees: 0,
    impayees: 0,
  });
  const [notificationsCount, setNotificationsCount] = useState(0);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      missionsAPI.getNouvelles(),
      missionsAPI.getNonCloturees(),
      missionsAPI.getRefusees(),
      missionsAPI.getEnCarence(),
      missionsAPI.getMissions('NOUVELLE'),
      notesAPI.getMesNotes().catch(() => ({ data: [] })),
      notificationsAPI.getAll().catch(() => ({ data: [] })),
      notificationsAPI.getUnreadCount().catch(() => ({ data: { count: 0 } })),
    ])
      .then(
        ([
          nouvelles,
          nonCloturees,
          refusees,
          enCarence,
          m,
          n,
          notifs,
          unread,
        ]) => {
          setCorbeilles({
            nouvelles: nouvelles.data.length,
            nonCloturees: nonCloturees.data.length,
            refusees: refusees.data.length,
            enCarence: enCarence.data.length,
          });
          setBucketData({
            nouvelles: nouvelles.data,
            nonCloturees: nonCloturees.data,
            refusees: refusees.data,
            enCarence: enCarence.data,
          });
          setMissions(m.data.content.slice(0, 5));

          // Process notes stats
          const notes = n.data || [];
          setNotesStats({
            total: notes.length,
            emises: notes.filter((note) => note.statut === 'EMISE').length,
            reglees: notes.filter((note) => note.statut === 'REGLEE').length,
            impayees: notes.filter((note) => note.statut === 'IMPAYEE').length,
          });

          // Process notifications
          const allNotifs = notifs.data?.content || [];
          setRecentNotifications(allNotifs.slice(0, 3));
          setNotificationsCount(unread.data?.count || 0);
        }
      )
      .finally(() => setLoading(false));
  }, []);

  const STATUS_BADGE = {
    NOUVELLE: { label: t('statuts.NOUVELLE'), cls: 'badge-blue' },
    ACCEPTEE: { label: t('statuts.ACCEPTEE'), cls: 'badge-green' },
    REFUSEE: { label: t('statuts.REFUSEE'), cls: 'badge-red' },
    EN_COURS: { label: t('statuts.EN_COURS'), cls: 'badge-purple' },
    CLOTUREE: { label: t('statuts.CLOTUREE'), cls: 'badge-gray' },
    EN_CARENCE: { label: t('statuts.EN_CARENCE'), cls: 'badge-orange' },
  };

  const cards = [
    {
      label: t('dashboard.new_missions'),
      value: corbeilles.nouvelles,
      Icon: Inbox,
      cls: 'blue',
      bucket: 'nouvelles',
    },
    {
      label: t('dashboard.non_cloturees'),
      value: corbeilles.nonCloturees,
      Icon: Settings,
      cls: 'green',
      bucket: 'nonCloturees',
    },
    {
      label: t('dashboard.en_carence'),
      value: corbeilles.enCarence,
      Icon: AlertTriangle,
      cls: 'orange',
      bucket: 'enCarence',
    },
    {
      label: t('dashboard.refusees'),
      value: corbeilles.refusees,
      Icon: Ban,
      cls: 'red',
      bucket: 'refusees',
    },
    {
      label: t('dashboard.notes_honoraires'),
      value: notesStats.total,
      Icon: Receipt,
      cls: 'purple',
      bucket: null,
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{t('dashboard.title')}</h1>
          <p>{t('dashboard.subtitle')}</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/missions')}
        >
          <ClipboardList size={16} />
          {t('dashboard.all_missions')}
        </button>
      </div>

      <div className="stats-grid">
        {cards.map((c) => (
          <div
            key={c.label}
            className={`stat-card ${c.cls}`}
            onClick={() =>
              c.bucket ? setSelectedBucket(c.bucket) : navigate('/notes')
            }
            style={{ cursor: c.bucket ? 'pointer' : 'default' }}
          >
            <div className="stat-icon">
              <c.Icon size={22} strokeWidth={1.5} />
            </div>
            <div className="stat-value">{loading ? '—' : c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Additional Stats */}
      {!loading && (
        <>
          {/* Buckets table */}
          <div className="card" style={{ marginTop: 20 }}>
            <div
              className="card-header"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                {[
                  { key: 'nouvelles', label: t('dashboard.new_missions') },
                  { key: 'nonCloturees', label: t('dashboard.non_cloturees') },
                  { key: 'refusees', label: t('dashboard.refusees') },
                  { key: 'enCarence', label: t('dashboard.en_carence') },
                ].map((b) => (
                  <button
                    key={b.key}
                    className="btn btn-sm"
                    style={{
                      background:
                        selectedBucket === b.key ? 'var(--brand)' : 'transparent',
                      color:
                        selectedBucket === b.key
                          ? 'white'
                          : 'var(--text)',
                      border:
                        selectedBucket === b.key
                          ? '1px solid var(--brand)'
                          : '1px solid var(--border)',
                    }}
                    onClick={() => setSelectedBucket(b.key)}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
              <button
                className="btn btn-outline"
                onClick={() => navigate('/missions')}
              >
                {t('dashboard.all_missions')}
              </button>
            </div>
            <div className="card-body table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Réf Sinistre</th>
                    <th>N° Mission</th>
                    <th>Type mission</th>
                    <th>Parcours</th>
                    <th>Tel Assuré</th>
                    <th>Créée le</th>
                    <th>Affectée le</th>
                    <th>État</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(bucketData[selectedBucket] || []).length === 0 && (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: 16 }}>
                        {t('common.empty') || 'Aucune mission'}
                      </td>
                    </tr>
                  )}
                  {(bucketData[selectedBucket] || []).map((m) => (
                    <tr key={m.id}>
                      <td>{m.referenceSinistre || '—'}</td>
                      <td>{m.numeroMission}</td>
                      <td>{m.typeMission || m.parcours}</td>
                      <td>{m.parcours}</td>
                      <td>{m.telephoneAssure || '—'}</td>
                      <td>
                        {m.dateCreation
                          ? new Date(m.dateCreation).toLocaleDateString()
                          : '—'}
                      </td>
                      <td>
                        {m.dateAffectation
                          ? new Date(m.dateAffectation).toLocaleDateString()
                          : '—'}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            STATUS_BADGE[m.statut]?.cls || 'badge-gray'
                          }`}
                        >
                          {STATUS_BADGE[m.statut]?.label || m.statut}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => navigate(`/missions/${m.id}`)}
                        >
                          {t('common.view') || 'Visualiser'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Notes Honoraires Breakdown */}
          {notesStats.total > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 16,
                marginTop: 20,
              }}
            >
              <div className="stat-card" style={{ background: 'var(--bg)' }}>
                <div className="stat-icon">
                  <Receipt
                    size={22}
                    strokeWidth={1.5}
                    color="var(--text-muted)"
                  />
                </div>
                <div
                  className="stat-value"
                  style={{ color: 'var(--text)', fontSize: 24 }}
                >
                  {notesStats.emises}
                </div>
                <div
                  className="stat-label"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t('dashboard.notes_emises') || 'Émises'}
                </div>
              </div>
              <div className="stat-card" style={{ background: 'var(--bg)' }}>
                <div className="stat-icon">
                  <CheckCircle
                    size={22}
                    strokeWidth={1.5}
                    color="var(--success)"
                  />
                </div>
                <div
                  className="stat-value"
                  style={{ color: 'var(--text)', fontSize: 24 }}
                >
                  {notesStats.reglees}
                </div>
                <div
                  className="stat-label"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t('dashboard.notes_reglees') || 'Réglées'}
                </div>
              </div>
              <div className="stat-card" style={{ background: 'var(--bg)' }}>
                <div className="stat-icon">
                  <AlertCircle
                    size={22}
                    strokeWidth={1.5}
                    color="var(--danger)"
                  />
                </div>
                <div
                  className="stat-value"
                  style={{ color: 'var(--text)', fontSize: 24 }}
                >
                  {notesStats.impayees}
                </div>
                <div
                  className="stat-label"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t('dashboard.notes_impayees') || 'Impayées'}
                </div>
              </div>
              {notesStats.total > 0 && (
                <div
                  className="stat-card"
                  style={{
                    background: 'var(--brand)',
                    color: 'white',
                    cursor: 'pointer',
                  }}
                  onClick={() => navigate('/notes')}
                >
                  <div className="stat-icon">
                    <TrendingUp size={22} strokeWidth={1.5} color="white" />
                  </div>
                  <div
                    className="stat-value"
                    style={{ color: 'white', fontSize: 24 }}
                  >
                    {notesStats.total}
                  </div>
                  <div
                    className="stat-label"
                    style={{ color: 'rgba(255,255,255,0.9)' }}
                  >
                    {t('dashboard.view_all_notes') || 'Voir tout'}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Recent Notifications */}
          {notificationsCount > 0 && recentNotifications.length > 0 && (
            <div className="card" style={{ marginTop: 20 }}>
              <div className="card-header">
                <span
                  className="card-title"
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <Bell size={16} />
                  {t('dashboard.recent_notifications') ||
                    'Notifications récentes'}
                  {notificationsCount > 0 && (
                    <span className="badge badge-red" style={{ marginLeft: 8 }}>
                      {notificationsCount} {t('common.new') || 'nouvelle(s)'}
                    </span>
                  )}
                </span>
                <button
                  className="btn btn-sm btn-outline"
                  onClick={() => navigate('/notifications')}
                >
                  {t('dashboard.see_all_notifications') || 'Voir tout'} →
                </button>
              </div>
              <div style={{ padding: '0 16px' }}>
                {recentNotifications.slice(0, 3).map((notif) => (
                  <div
                    key={notif.id}
                    style={{
                      padding: '12px 0',
                      borderBottom: '1px solid var(--border)',
                      background: !notif.lu ? 'var(--bg)' : 'transparent',
                      borderRadius: !notif.lu ? 8 : 0,
                      paddingLeft: !notif.lu ? 8 : 0,
                      paddingRight: !notif.lu ? 8 : 0,
                    }}
                    onClick={() =>
                      navigate(notif.lienAction || '/notifications')
                    }
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'start',
                        marginBottom: 4,
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 500,
                            marginBottom: 2,
                          }}
                        >
                          {notif.message}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: 'var(--text-muted)',
                            display: 'flex',
                            gap: 8,
                            alignItems: 'center',
                          }}
                        >
                          <span>
                            {new Date(notif.createdAt).toLocaleDateString()}
                          </span>
                          <span>•</span>
                          <span
                            className={`badge ${!notif.lu ? 'badge-red' : 'badge-gray'}`}
                            style={{ fontSize: 9, padding: '2px 6px' }}
                          >
                            {!notif.estLue
                              ? t('common.new') || 'Nouveau'
                              : t('common.read') || 'Lu'}
                          </span>
                        </div>
                      </div>
                      {!notif.estLue && (
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: 'var(--brand)',
                            flexShrink: 0,
                            marginTop: 4,
                          }}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div className="card">
        <div className="card-header">
          <span className="card-title">
            {t('dashboard.new_missions_table')}
          </span>
          <button
            className="btn btn-sm btn-outline"
            onClick={() => navigate('/missions?statut=NOUVELLE')}
          >
            {t('dashboard.see_all')}
          </button>
        </div>
        <div className="table-wrap">
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center' }}>
              <span className="loading-spin dark" />
            </div>
          ) : missions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Inbox size={40} strokeWidth={1} />
              </div>
              <p>{t('dashboard.no_missions')}</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Réf Sinistre</th>
                  <th>N° Mission</th>
                  <th>Type mission</th>
                  <th>Parcours</th>
                  <th>Tel Assuré</th>
                  <th>Créée le</th>
                  <th>Affectée le</th>
                  <th>Etat</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {missions.map((m) => {
                  const s = STATUS_BADGE[m.statut] || {
                    label: m.statut,
                    cls: 'badge-gray',
                  };
                  return (
                    <tr key={m.id}>
                      <td>
                        <strong>{m.referenceSinistre}</strong>
                      </td>
                      <td>{m.numeroMission}</td>
                      <td>
                        <span className="badge badge-purple">
                          {m.typeMission?.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td>{m.parcours || '—'}</td>
                      <td>{m.telephoneAssure || '—'}</td>
                      <td>
                        {m.dateCreation
                          ? new Date(m.dateCreation).toLocaleDateString('fr-FR')
                          : '—'}
                      </td>
                      <td>
                        {m.dateAffectation
                          ? new Date(m.dateAffectation).toLocaleDateString(
                              'fr-FR'
                            )
                          : '—'}
                      </td>
                      <td>
                        <span className={`badge ${s.cls}`}>{s.label}</span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => navigate(`/missions/${m.id}`)}
                        >
                          {t('missions.view') || 'Visualiser'} →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
