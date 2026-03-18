import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { toast } from 'react-hot-toast';
import { Bell, CheckCircle, XCircle, DollarSign, FileText, AlertTriangle, Inbox } from 'lucide-react';
import {
  selectIsAuthenticated,
  selectUser,
} from '../store/slices/authSlice';
import {
  addNotification,
  fetchUnreadCount,
  fetchNotifications,
  selectNotifications,
} from '../store/slices/notificationSlice';

// Icônes par type de notification
const NOTIFICATION_ICONS = {
  NOUVELLE_MISSION: Inbox,
  MISSION_ACCEPTEE: CheckCircle,
  MISSION_REFUSEE: XCircle,
  DEVIS_ACCORDE: DollarSign,
  RAPPORT_PRET: FileText,
  CARENCE: AlertTriangle,
};

// Couleurs par type
const NOTIFICATION_COLORS = {
  NOUVELLE_MISSION: 'var(--brand)',
  MISSION_ACCEPTEE: 'var(--success)',
  MISSION_REFUSEE: 'var(--danger)',
  DEVIS_ACCORDE: 'var(--success)',
  RAPPORT_PRET: 'var(--info)',
  CARENCE: 'var(--warning)',
};

/**
 * Hook pour gérer les notifications WebSocket en temps réel
 * À utiliser dans App.jsx ou Layout pour couvrir toute l'application
 */
export function useRealtimeNotifications() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const notifications = useSelector(selectNotifications);
  const clientRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
      return;
    }

    // Charger les notifications initiales
    dispatch(fetchNotifications());
    dispatch(fetchUnreadCount());

    // Configurer WebSocket avec le nouvel endpoint
    const socket = new SockJS('http://localhost:8081/ws');
    const client = new Client({
      webSocketFactory: () => socket,
      debug: (str) => console.log('[WebSocket]', str),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = () => {
      console.log('[WebSocket] Connecté aux notifications');
      
      // S'abonner aux notifications personnelles (endpoint utilisateur)
      client.subscribe('/user/queue/notifications', (message) => {
        const newNotif = JSON.parse(message.body);
        console.log('[WebSocket] Nouvelle notification:', newNotif);

        // Ajouter au store Redux
        dispatch(addNotification(newNotif));
        dispatch(fetchUnreadCount());

        // Afficher toast personnalisé
        const IconComponent = NOTIFICATION_ICONS[newNotif.type] || Bell;
        const iconColor = NOTIFICATION_COLORS[newNotif.type] || 'var(--brand)';

        toast.custom(
          (t) => (
            <div
              onClick={() => {
                toast.dismiss(t.id);
                // Naviguer vers la mission si applicable
                if (newNotif.missionId) {
                  window.location.href = `/missions/${newNotif.missionId}`;
                } else {
                  window.location.href = '/notifications';
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px 20px',
                background: 'var(--surface)',
                borderLeft: `4px solid ${iconColor}`,
                borderRadius: '8px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                cursor: 'pointer',
                minWidth: '320px',
                maxWidth: '400px',
              }}
            >
              <div style={{ color: iconColor, flexShrink: 0 }}>
                <IconComponent size={24} />
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: '14px',
                    color: 'var(--text)',
                    marginBottom: '4px',
                  }}
                >
                  {newNotif.titre}
                </div>
                <div
                  style={{
                    fontSize: '13px',
                    color: 'var(--text-muted)',
                    lineHeight: '1.4',
                  }}
                >
                  {newNotif.message}
                </div>
              </div>
            </div>
          ),
          {
            duration: 6000,
            position: 'top-right',
          }
        );
      });
    };

    client.onStompError = (frame) => {
      console.error('[WebSocket] STOMP error:', frame);
    };

    client.onDisconnect = () => {
      console.log('[WebSocket] Déconnecté');
    };

    client.activate();
    clientRef.current = client;

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
    };
  }, [dispatch, isAuthenticated, user]);

  return { notifications };
}

export default useRealtimeNotifications;
