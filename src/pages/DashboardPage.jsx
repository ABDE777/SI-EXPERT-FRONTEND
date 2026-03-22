import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '../store/slices/authSlice';
import { useTranslation } from 'react-i18next';
import { missionsAPI, notificationsAPI } from '../api';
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
  Lock,
} from 'lucide-react';
import { showError } from '../components/Notification';

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');
  // Keep column order predictable; put Actions first for Arabic, last otherwise.
  const tableDir = 'ltr';
  const tableAlign = langIsAr ? 'right' : 'left';
  const baseColumns = [
    'ref',
    'num',
    'type',
    'parcours',
    'tel',
    'dateCreation',
    'dateAffectation',
    'statut',
    'actions',
  ];
  const columns = langIsAr
    ? ['actions', ...baseColumns.filter((c) => c !== 'actions')]
    : baseColumns;
  const renderHeader = (col) => {
    const labelMap = {
      ref: tf('missions.ref_sinistre', 'مرجع الحادث', 'Réf Sinistre'),
      num: tf('missions.num_mission', 'رقم المهمة', 'N° Mission'),
      type: tf('missions.type_mission', 'نوع المهمة', 'Type mission'),
      parcours: tf('missions.parcours', 'المسار', 'Parcours'),
      tel: tf('missions.tel_assure', 'هاتف المؤمَّن', 'Tel Assuré'),
      dateCreation: tf('missions.date_creation', 'تاريخ الإنشاء', 'Créée le'),
      dateAffectation: tf('missions.date_affectation', 'تاريخ الإسناد', 'Affectée le'),
      statut: tf('missions.statut_mission', 'الحالة', 'État'),
      actions: tf('common.actions', 'إجراءات', 'Actions'),
    };
    return (
      <th key={col} style={{ textAlign: tableAlign }}>
        {labelMap[col] || col}
      </th>
    );
  };
  const renderCell = (col, m) => {
    switch (col) {
      case 'ref':
        return (
          <td key="ref">
            <strong>{m.referenceSinistre || '—'}</strong>
          </td>
        );
      case 'num':
        return <td key="num">{m.numeroMission || '—'}</td>;
      case 'type':
        return (
          <td key="type">
            <span className="badge badge-purple">
              {(m.typeMission || m.parcours || '—').replace(/_/g, ' ')}
            </span>
          </td>
        );
      case 'parcours':
        return <td key="parcours">{m.parcours || '—'}</td>;
      case 'tel':
        return <td key="tel">{m.telephoneAssure || '—'}</td>;
      case 'dateCreation':
        return (
          <td key="dateCreation">
            {m.dateCreation
              ? new Date(m.dateCreation).toLocaleDateString(
                  langIsAr ? 'ar' : 'fr-FR'
                )
              : '—'}
          </td>
        );
      case 'dateAffectation':
        return (
          <td key="dateAffectation">
            {m.dateAffectation
              ? new Date(m.dateAffectation).toLocaleDateString(
                  langIsAr ? 'ar' : 'fr-FR'
                )
              : '—'}
          </td>
        );
      case 'statut': {
        const s = STATUS_BADGE[m.statut] || { cls: 'badge-gray' };
        return (
          <td key="statut">
            <span className={`badge ${s.cls}`}>{statusLabel(m.statut)}</span>
          </td>
        );
      }
      case 'actions':
        return (
          <td key="actions">
            <button
              className="btn btn-sm btn-outline"
              onClick={() => navigate(`/missions/${m.id}`)}
            >
              {tf('common.view', 'عرض', 'Visualiser')}
            </button>
          </td>
        );
      default:
        return <td key={col}>—</td>;
    }
  };
  const tf = (key, ar, fr) => {
    const val = t(key);
    if (val && val !== key) return val;
    return langIsAr ? ar : fr;
  };
  const statusLabel = (statut) =>
    tf(
      `statuts.${statut}`,
      statut === 'NOUVELLE'
        ? 'جديدة'
        : statut === 'ACCEPTEE'
        ? 'مقبولة'
        : statut === 'EN_COURS'
        ? 'جارية'
        : statut === 'REFUSEE'
        ? 'مرفوضة'
        : statut === 'EN_CARENCE'
        ? 'في حالة عجز'
        : statut === 'CLOTUREE'
        ? 'مغلقة'
        : statut,
      statut
    );
  const user = useSelector(selectUser);
  const [corbeilles, setCorbeilles] = useState({
    nouvelles: 0,
    nonCloturees: 0,
    refusees: 0,
    enCarence: 0,
    cloturees: 0,
  });
  const [bucketData, setBucketData] = useState({
    nouvelles: [],
    nonCloturees: [],
    refusees: [],
    enCarence: [],
    cloturees: [],
  });
  const [selectedBucket, setSelectedBucket] = useState('nouvelles');
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notificationsCount, setNotificationsCount] = useState(0);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  // Check if user was redirected due to limited access
  const limitedAccess = location.state?.limitedAccess;
  const attemptedPath = location.state?.attemptedPath;

  // Clear the state after reading it
  useEffect(() => {
    if (limitedAccess) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [limitedAccess, location.pathname, navigate]);

  useEffect(() => {
    Promise.all([
      missionsAPI.getNouvelles().catch(() => ({ data: [] })),
      missionsAPI.getNonCloturees().catch(() => ({ data: [] })),
      missionsAPI.getRefusees().catch(() => ({ data: [] })),
      missionsAPI.getEnCarence().catch(() => ({ data: [] })),
      missionsAPI.getMissions('CLOTUREE').catch(() => ({ data: [] })),
      notificationsAPI.getAll().catch(() => ({ data: [] })),
      notificationsAPI.getUnreadCount().catch(() => ({ data: { count: 0 } })),
    ])
      .then(
        ([
          nouvelles,
          nonCloturees,
          refusees,
          enCarence,
          clotureesResp,
          notifs,
          unread,
        ]) => {
          const extractData = (res) => {
            if (Array.isArray(res)) return res;
            if (Array.isArray(res?.data?.content)) return res.data.content;
            if (Array.isArray(res?.data?.data)) return res.data.data;
            if (Array.isArray(res?.data)) return res.data;
            return [];
          };

          const nouvellesData = extractData(nouvelles);
          const nonClotureesData = extractData(nonCloturees);
          const refuseesData = extractData(refusees);
          const enCarenceData = extractData(enCarence);
          const clotureesData = extractData(clotureesResp);
          
          setCorbeilles({
            nouvelles: nouvellesData.length,
            nonCloturees: nonClotureesData.length,
            refusees: refuseesData.length,
            enCarence: enCarenceData.length,
            cloturees: clotureesResp?.data?.totalElements ?? clotureesData.length,
          });
          setBucketData({
            nouvelles: nouvellesData,
            nonCloturees: nonClotureesData,
            refusees: refuseesData,
            enCarence: enCarenceData,
            cloturees: clotureesData,
          });
          // utiliser les nouvelles missions pour le bloc "missions récentes"
          setMissions(nouvellesData.slice(0, 5));

          // Process notifications
          const allNotifs = Array.isArray(notifs.data?.content) ? notifs.data.content : (Array.isArray(notifs.data) ? notifs.data : []);
          setRecentNotifications(allNotifs.slice(0, 3));
          setNotificationsCount(unread.data?.count || 0);
        }
      )
      .catch((error) => {
        console.error('Dashboard data loading error:', error);
        showError('Erreur lors du chargement des données du tableau de bord');
        // Set empty data to prevent crashes
        setCorbeilles({ nouvelles: 0, nonCloturees: 0, refusees: 0, enCarence: 0, cloturees: 0 });
        setBucketData({ nouvelles: [], nonCloturees: [], refusees: [], enCarence: [], cloturees: [] });
        setMissions([]);
        setRecentNotifications([]);
        setNotificationsCount(0);
      })
      .finally(() => setLoading(false));
  }, []);

  const STATUS_BADGE = {
    NOUVELLE: { cls: 'badge-blue' },
    ACCEPTEE: { cls: 'badge-green' },
    REFUSEE: { cls: 'badge-red' },
    EN_COURS: { cls: 'badge-purple' },
    CLOTUREE: { cls: 'badge-gray' },
    EN_CARENCE: { cls: 'badge-orange' },
  };

  const cards = [
    {
      label: tf('dashboard.new_missions', 'المهام الجديدة', 'Nouvelles missions'),
      value: corbeilles.nouvelles,
      Icon: Inbox,
      cls: 'blue',
      bucket: 'nouvelles',
    },
    {
      label: tf('dashboard.non_cloturees', 'المهام غير المغلقة', 'Missions non clôturées'),
      value: corbeilles.nonCloturees,
      Icon: Settings,
      cls: 'green',
      bucket: 'nonCloturees',
    },
    {
      label: tf('dashboard.en_carence', 'مهام في حالة عجز', 'Missions en carence'),
      value: corbeilles.enCarence,
      Icon: AlertTriangle,
      cls: 'orange',
      bucket: 'enCarence',
    },
    {
      label: tf('dashboard.refusees', 'المهام المرفوضة', 'Missions refusées'),
      value: corbeilles.refusees,
      Icon: Ban,
      cls: 'red',
      bucket: 'refusees',
    },
    {
      label: tf('dashboard.cloturees', 'المهام المغلقة', 'Missions clôturées'),
      value: corbeilles.cloturees,
      Icon: CheckCircle,
      cls: 'gray',
      bucket: 'cloturees',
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

      {/* Limited Access Alert */}
      {limitedAccess && (
        <div
          className="alert alert-warning"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 16px',
            marginBottom: 16,
            background: 'var(--warning-bg, #fff3cd)',
            border: '1px solid var(--warning-border, #ffc107)',
            borderRadius: 8,
            color: 'var(--warning-text, #856404)',
          }}
        >
          <Lock size={20} />
          <div style={{ flex: 1 }}>
            <strong>Accès limité</strong>
            <p style={{ margin: '4px 0 0', fontSize: 14 }}>
              Vous n'avez pas les permissions nécessaires pour accéder à{' '}
              <code>{attemptedPath}</code>. Vous avez été redirigé vers le tableau de bord avec un accès limité.
            </p>
          </div>
        </div>
      )}

      <div className="stats-grid">
        {cards.map((c) => (
          <div
            key={c.label}
            className={`stat-card ${c.cls}`}
            onClick={() => setSelectedBucket(c.bucket)}
            style={{ cursor: 'pointer' }}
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
      {/* Tableau des corbeilles */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="card-title">
          {tf('dashboard.bucket_table', 'المهام حسب السلة', 'Missions par corbeille')} · {cards.find((c) => c.bucket === selectedBucket)?.label || selectedBucket}
        </span>
          </div>
            <div className="card-body table-wrap">
              <table dir={tableDir} style={{ textAlign: tableAlign }}>
                <thead>
                  <tr>{columns.map(renderHeader)}</tr>
                </thead>
                <tbody>
                  {(bucketData[selectedBucket] || []).length === 0 ? (
                    <tr>
                      <td colSpan={columns.length} style={{ textAlign: 'center', padding: 12 }}>
                        {tf('common.empty', 'لا توجد مهام', 'Aucune mission')}
                      </td>
                    </tr>
                  ) : (
                    (bucketData[selectedBucket] || []).map((m) => (
                      <tr key={m.id}>{columns.map((c) => renderCell(c, m))}</tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Notifications */}
          {notificationsCount > 0 && recentNotifications.length > 0 && (
            <div className="card" style={{ marginTop: 20 }}>
              <div className="card-header">
                <span
                  className="card-title"
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <Bell size={16} />
                  {tf('dashboard.recent_notifications', 'إشعارات حديثة', 'Notifications récentes')}
                  {notificationsCount > 0 && (
                    <span className="badge badge-red" style={{ marginLeft: 8 }}>
                      {notificationsCount} {tf('common.new', 'جديد', 'nouvelle(s)')}
                    </span>
                  )}
                </span>
                <button
                  className="btn btn-sm btn-outline"
                  onClick={() => navigate('/notifications')}
                >
                  {tf('dashboard.see_all_notifications', 'عرض الكل', 'Voir tout')} →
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
                              ? tf('common.new', 'جديد', 'Nouveau')
                              : tf('common.read', 'مقروء', 'Lu')}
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

    </div>
  );
}
