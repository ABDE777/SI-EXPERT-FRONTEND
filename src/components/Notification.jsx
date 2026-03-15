import { CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';

/**
 * Professional Notification Component
 * Usage: Call showNotification(type, message) to display alerts
 */

// Notification types
export const NotificationType = {
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning',
    INFO: 'info'
};

// Internal state for active notifications
let activeNotifications = [];
let listeners = [];

// Notify function at module level (so it can be used outside the hook)
const notifyListeners = () => {
    listeners.forEach(cb => cb([...activeNotifications]));
};

const removeNotification = (id) => {
    activeNotifications = activeNotifications.filter(n => n.id !== id);
    notifyListeners();
};

// Subscribe to notification changes
export function useNotifications() {
    const subscribe = (callback) => {
        listeners.push(callback);
        return () => {
            listeners = listeners.filter(l => l !== callback);
        };
    };

    const clearAll = () => {
        activeNotifications = [];
        notifyListeners();
    };

    return {
        notifications: activeNotifications,
        removeNotification,
        clearAll
    };
}

// Module-level notify function
const notify = (type, message, duration = 4000) => {
    const id = Date.now();
    const notification = { id, type, message, duration };

    activeNotifications = [...activeNotifications, notification];
    notifyListeners();

    // Auto-remove after duration
    if (duration > 0) {
        setTimeout(() => removeNotification(id), duration);
    }

    return id;
};

// Show methods for each type
export const showSuccess = (message, duration) => notify(NotificationType.SUCCESS, message, duration);
export const showError = (message, duration) => notify(NotificationType.ERROR, message, duration);
export const showWarning = (message, duration) => notify(NotificationType.WARNING, message, duration);
export const showInfo = (message, duration) => notify(NotificationType.INFO, message, duration);
export const showNotification = (type, message, duration) => notify(type, message, duration);

// Confirmation dialog
export const showConfirm = (message, onConfirm, onCancel) => {
  const confirmed = window.confirm(message);
  if (confirmed && onConfirm) {
    onConfirm();
  } else if (!confirmed && onCancel) {
    onCancel();
  }
  return confirmed;
};

// Get current notifications
export const getNotifications = () => [...activeNotifications];

// Icon mapping
const iconMap = {
    [NotificationType.SUCCESS]: CheckCircle,
    [NotificationType.ERROR]: AlertTriangle,
    [NotificationType.WARNING]: Info,
    [NotificationType.INFO]: Info
};

// Color mapping
const colorMap = {
    [NotificationType.SUCCESS]: { bg: '#d4edda', border: '#28a745', text: '#155724', icon: '#28a745' },
    [NotificationType.ERROR]: { bg: '#f8d7da', border: '#dc3545', text: '#721c24', icon: '#dc3545' },
    [NotificationType.WARNING]: { bg: '#fff3cd', border: '#ffc107', text: '#856404', icon: '#ffc107' },
    [NotificationType.INFO]: { bg: '#d1ecf1', border: '#17a2b8', text: '#0c5460', icon: '#17a2b8' }
};

// Notification Container Component
export function NotificationContainer({ children }) {
    return (
        <>
            {children}
            <NotificationPortal />
        </>
    );
}

// Portal for rendering notifications at top level
function NotificationPortal() {
    const { notifications, removeNotification } = useNotifications();

    if (notifications.length === 0) return null;

    return (
        <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            pointerEvents: 'none'
        }}>
            {notifications.map(notification => (
                <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onClose={() => removeNotification(notification.id)}
                />
            ))}
        </div>
    );
}

// Individual Notification Item
function NotificationItem({ notification, onClose }) {
    const Icon = iconMap[notification.type];
    const colors = colorMap[notification.type];

    return (
        <div
            onClick={onClose}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 18px',
                minWidth: '320px',
                maxWidth: '450px',
                backgroundColor: colors.bg,
                borderLeft: `4px solid ${colors.border}`,
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                cursor: 'pointer',
                pointerEvents: 'auto',
                animation: 'slideIn 0.3s ease-out',
                transition: 'all 0.3s ease',
                opacity: 0.98,
                backdropFilter: 'blur(10px)'
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '1';
                e.currentTarget.style.transform = 'translateX(-5px)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '0.98';
                e.currentTarget.style.transform = 'translateX(0)';
            }}
        >
            <Icon size={20} strokeWidth={2} color={colors.icon} style={{ flexShrink: 0 }} />
            <span style={{
                flex: 1,
                color: colors.text,
                fontSize: '14px',
                fontWeight: '500',
                lineHeight: '1.4'
            }}>
                {notification.message}
            </span>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                }}
                style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0.6,
                    transition: 'opacity 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.opacity = '1'}
                onMouseLeave={(e) => e.target.style.opacity = '0.6'}
            >
                <XCircle size={18} color={colors.text} />
            </button>
        </div>
    );
}

// Animation styles (inject once)
if (!document.getElementById('notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(450px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 0.98;
      }
    }
    
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 0.98;
      }
      to {
        transform: translateX(450px);
        opacity: 0;
      }
    }
  `;
    document.head.appendChild(style);
}
