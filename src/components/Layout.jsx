import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n/index.js';
import {
  LayoutDashboard,
  ClipboardList,
  FileText,
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
  Sun,
  Moon,
  LogOut,
  X,
  Building2,
  Users,
  Settings,
  Shield,
  TrendingUp,
  Receipt,
} from 'lucide-react';

const LANGS = [
  { code: 'fr', label: 'Français', short: 'FR', flag: '🇫🇷' },
  { code: 'en', label: 'English', short: 'EN', flag: '🇬🇧' },
  { code: 'ar', label: 'العربية', short: 'AR', flag: '🇸🇦' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggle: toggleTheme } = useTheme();
  const { unreadCount: unread } = useNotifications();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [langOpen, setLangOpen] = useState(false);

  // Role-based navigation items
  const canAccessGarages =
    user?.role && ['expert', 'gestionnaire', 'admin'].includes(user.role);
  const canAccessUsers = user?.role === 'admin';
  const canAccessNotes = user?.role && ['expert', 'admin'].includes(user.role);

  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    return saved !== null ? saved === 'true' : window.innerWidth < 1280;
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', String(collapsed));
  }, [collapsed]);

  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, []);

  // Fermer le menu déroulant de langue quand on clique en dehors
  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest('.lang-switcher')) setLangOpen(false);
    };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const changeLang = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('lang', code);
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = code;
    setLangOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  const currentLang = LANGS.find((l) => l.code === i18n.language) || LANGS[0];
  const initials = user
    ? `${(user.nom?.[0] || '').toUpperCase()}${(user.prenom?.[0] || '').toUpperCase()}`
    : '?';

  const isCollapsed = collapsed;

  return (
    <div className={`layout${isCollapsed ? ' sidebar-collapsed' : ''}`}>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ======= SIDEBAR ======= */}
      <aside className={`sidebar${mobileOpen ? ' sidebar-mobile-open' : ''}`}>
        {/* Brand row */}
        <div className="sidebar-brand">
          {/* Full logo when expanded */}
          {!isCollapsed && (
            <img
              src="/image.png"
              alt="Wafa Assurance"
              className="sidebar-logo-img"
            />
          )}
          {/* Mini logo icon when collapsed */}
          {isCollapsed && (
            <img src="/Logo.png" alt="Logo" className="sidebar-mini-logo" />
          )}
          {/* Desktop collapse toggle */}
          <button
            className="sidebar-toggle"
            onClick={() => setCollapsed((p) => !p)}
            title={isCollapsed ? t('common.expand') : t('common.collapse')}
          >
            {isCollapsed ? (
              <ChevronRight size={15} />
            ) : (
              <ChevronLeft size={15} />
            )}
          </button>
          {/* Mobile close */}
          <button
            className="sidebar-close-btn"
            onClick={() => setMobileOpen(false)}
          >
            <X size={15} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {!isCollapsed && (
            <div className="nav-section">{t('nav.principal')}</div>
          )}

          <NavLink
            to="/dashboard"
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            onClick={() => setMobileOpen(false)}
            title={t('nav.dashboard')}
          >
            <span className="nav-icon">
              <LayoutDashboard size={18} />
            </span>
            <span className="nav-label">{t('nav.dashboard')}</span>
          </NavLink>

          <NavLink
            to="/missions"
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            onClick={() => setMobileOpen(false)}
            title={t('nav.missions')}
          >
            <span className="nav-icon">
              <ClipboardList size={18} />
            </span>
            <span className="nav-label">{t('nav.missions')}</span>
          </NavLink>

          {!isCollapsed && (
            <div className="nav-section" style={{ marginTop: 8 }}>
              {t('nav.facturation')}
            </div>
          )}

          {canAccessNotes && (
            <NavLink
              to="/notes"
              className={({ isActive }) =>
                `nav-item${isActive ? ' active' : ''}`
              }
              onClick={() => setMobileOpen(false)}
              title={t('nav.notes')}
            >
              <span className="nav-icon">
                <FileText size={18} />
              </span>
              <span className="nav-label">{t('nav.notes')}</span>
            </NavLink>
          )}

          <NavLink
            to="/factures-reparation"
            className={({ isActive }) =>
              `nav-item${isActive ? ' active' : ''}`
            }
            onClick={() => setMobileOpen(false)}
            title={t('nav.factures_reparation') || 'Factures de Réparation'}
          >
            <span className="nav-icon">
              <Receipt size={18} />
            </span>
            <span className="nav-label">{t('nav.factures_reparation') || 'Factures de Réparation'}</span>
          </NavLink>

          {user?.role === 'admin' || user?.role === 'gestionnaire' ? (
            <NavLink
              to="/analytics"
              className={({ isActive }) =>
                `nav-item${isActive ? ' active' : ''}`
              }
              onClick={() => setMobileOpen(false)}
              title={t('nav.analytics') || 'Analytics'}
            >
              <span className="nav-icon">
                <TrendingUp size={18} />
              </span>
              <span className="nav-label">{t('nav.analytics') || 'Analytics'}</span>
            </NavLink>
          ) : null}

          {!isCollapsed && (
            <div className="nav-section" style={{ marginTop: 8 }}>
              {t('nav.systeme')}
            </div>
          )}

          {canAccessGarages && (
            <NavLink
              to="/garages"
              className={({ isActive }) =>
                `nav-item${isActive ? ' active' : ''}`
              }
              onClick={() => setMobileOpen(false)}
              title={t('nav.garages')}
            >
              <span className="nav-icon">
                <Building2 size={18} />
              </span>
              <span className="nav-label">{t('nav.garages')}</span>
            </NavLink>
          )}

          {canAccessUsers && (
            <NavLink
              to="/users"
              className={({ isActive }) =>
                `nav-item${isActive ? ' active' : ''}`
              }
              onClick={() => setMobileOpen(false)}
              title={t('nav.users')}
            >
              <span className="nav-icon">
                <Users size={18} />
              </span>
              <span className="nav-label">{t('nav.users')}</span>
            </NavLink>
          )}

          {!isCollapsed && (
            <div className="nav-section" style={{ marginTop: 8 }}>
              {t('nav.notifications')}
            </div>
          )}

          <NavLink
            to="/notifications"
            end
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            onClick={() => setMobileOpen(false)}
            title={t('nav.notifications')}
          >
            <span className="nav-icon">
              <Bell size={18} />
            </span>
            <span className="nav-label">{t('nav.notifications')}</span>
            {unread > 0 && <span className="nav-badge">{unread}</span>}
          </NavLink>

          <NavLink
            to="/notifications/preferences"
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            onClick={() => setMobileOpen(false)}
            title={t('nav.preferences')}
          >
            <span className="nav-icon">
              <Settings size={18} />
            </span>
            <span className="nav-label">{t('nav.preferences')}</span>
          </NavLink>

          {user?.role === 'admin' && (
            <NavLink
              to="/security-tools"
              className={({ isActive }) =>
                `nav-item${isActive ? ' active' : ''}`
              }
              onClick={() => setMobileOpen(false)}
              title={t('nav.security')}
            >
              <span className="nav-icon">
                <Shield size={18} />
              </span>
              <span className="nav-label">{t('nav.security')}</span>
            </NavLink>
          )}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{initials}</div>
            {!isCollapsed && (
              <div className="user-text">
                <div className="user-name">
                  {user?.nom} {user?.prenom}
                </div>
                <div className="user-role">
                  {t(`roles.${user?.role?.toLowerCase()}`) ||
                    user?.role?.replace('ROLE_', '')}
                </div>
              </div>
            )}
            <button
              className="logout-btn"
              onClick={handleLogout}
              title={t('common.logout')}
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* ======= MAIN ======= */}
      <main className="main-content">
        <div className="topbar">
          {/* Hamburger - mobile */}
          <button
            className="hamburger-btn"
            onClick={() => setMobileOpen((p) => !p)}
          >
            <Menu size={20} />
          </button>

          {/* Title */}
          <div className="topbar-brand">
            <div className="topbar-title">{t('topbar.title')}</div>
            <div className="topbar-sub">{t('topbar.subtitle')}</div>
          </div>

          {/* Right controls */}
          <div className="topbar-controls">
            {/* Theme toggle */}
            <button
              className="topbar-icon-btn"
              onClick={toggleTheme}
              title={theme === 'light' ? t('theme.dark') : t('theme.light')}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Language switcher */}
            <div className="lang-switcher">
              <button
                className="lang-pill"
                onClick={() => setLangOpen((p) => !p)}
              >
                <span className="lang-flag">{currentLang.flag}</span>
                <span className="lang-code">{currentLang.short}</span>
              </button>
              {langOpen && (
                <div className="lang-dropdown">
                  {LANGS.map((l) => (
                    <button
                      key={l.code}
                      className={`lang-option${i18n.language === l.code ? ' active' : ''}`}
                      onClick={() => changeLang(l.code)}
                    >
                      <span>{l.flag}</span>
                      <span className="lang-option-label">{l.label}</span>
                      {i18n.language === l.code && (
                        <span className="lang-check">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile logo */}
            <img src="/image.png" alt="" className="topbar-logo" />
          </div>
        </div>

        <Outlet />
      </main>
    </div>
  );
}
