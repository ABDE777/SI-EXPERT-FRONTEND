import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectNotifications,
  selectUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  fetchNotifications,
  fetchUnreadCount,
} from '../store/slices/notificationSlice';
import { selectIsAuthenticated } from '../store/slices/authSlice';
import { useTranslation } from 'react-i18next';
import {
  Bell,
  BellOff,
  CheckCheck,
  Inbox,
  ClipboardList,
  CheckCircle,
  XCircle,
  DollarSign,
  FileText,
  AlertTriangle,
} from 'lucide-react';

const TYPE_ICON = {
  NOUVELLE_MISSION: <Inbox size={22} />,
  MISSION_ACCEPTEE: <CheckCircle size={22} color="var(--success)" />,
  MISSION_REFUSEE: <XCircle size={22} color="var(--danger)" />,
  DEVIS_ACCORDE: <DollarSign size={22} color="var(--success)" />,
  RAPPORT_PRET: <FileText size={22} />,
  CARENCE: <AlertTriangle size={22} color="var(--warning)" />,
  DEFAULT: <Bell size={22} />,
};

export default function NotificationsPage() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const notifications = useSelector(selectNotifications);
  const unreadCount = useSelector(selectUnreadCount);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Charger les notifications au montage
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchNotifications());
      dispatch(fetchUnreadCount());
    }
  }, [dispatch, isAuthenticated]);

  const handleMarkAsRead = (id) => {
    dispatch(markNotificationAsRead(id));
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllNotificationsAsRead());
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={22} /> {t('nav.notifications')}
          </h1>
          <p>
            {unreadCount > 0
              ? t('notif.unread', { count: unreadCount })
              : t('notif.all_read')}
          </p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-outline" onClick={handleMarkAllAsRead}>
            <CheckCheck size={15} /> {t('notif.mark_all')}
          </button>
        )}
      </div>

      <div className="card">
        {notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <BellOff size={40} strokeWidth={1} />
            </div>
            <p>{t('notif.none')}</p>
          </div>
        ) : (
          <div style={{ padding: '0 22px' }}>
            {notifications.map((n) => (
              <div
                key={n.id}
                className="notification-item"
                style={{
                  background: n.lu ? 'transparent' : 'var(--brand-light)',
                  margin: '0 -22px',
                  padding: '14px 22px',
                  cursor: !n.lu ? 'pointer' : 'default',
                  borderBottom: '1px solid var(--border)',
                }}
                onClick={() => !n.lu && handleMarkAsRead(n.id)}
              >
                <div style={{ flexShrink: 0, color: 'var(--text-muted)' }}>
                  {TYPE_ICON[n.type] || TYPE_ICON.DEFAULT}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    className="notif-msg"
                    style={{ fontWeight: n.lu ? 400 : 600 }}
                  >
                    {n.message}
                  </div>
                  <div className="notif-time">
                    {n.createdAt
                      ? new Date(n.createdAt).toLocaleString('fr-FR')
                      : ''}
                    {n.missionId && (
                      <span
                        style={{
                          marginLeft: 8,
                          color: 'var(--brand)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <ClipboardList size={11} /> Mission #{n.missionId}
                      </span>
                    )}
                  </div>
                </div>
                {!n.lu && <div className="notif-dot" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
