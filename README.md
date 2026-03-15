# 🎨 SI Expert Frontend - Application React

![React](https://img.shields.io/badge/React-18.2.0-blue?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-5.0.0-646CFF?style=for-the-badge&logo=vite)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4.0-06B6D4?style=for-the-badge&logo=tailwind-css)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0.0-3178C6?style=for-the-badge&logo=typescript)

## 📋 Table des Matières

- [📖 Description](#-description)
- [🎯 Objectifs](#-objectifs)
- [🏗️ Architecture](#️-architecture)
- [🚀 Démarrage Rapide](#-démarrage-rapide)
- [📁 Structure du Projet](#-structure-du-projet)
- [🎨 Composants](#-composants)
- [🌐 API Integration](#-api-integration)
- [🔐 Authentification](#-authentification)
- [🌍 Internationalisation](#-internationalisation)
- [🎨 Design System](#-design-system)
- [📊 Pages et Fonctionnalités](#-pages-et-fonctionnalités)
- [🧪 Tests](#-tests)
- [📦 Déploiement](#-déploiement)

---

## 📖 Description

Le frontend **SI Expert** est une application web moderne construite avec React 18, Vite et TailwindCSS. Elle offre une interface utilisateur intuitive et responsive pour la gestion des missions d'expertise automobile, avec un support complet du multilinguisme (Français/Arabe).

### 🎯 Fonctionnalités Principales

- ✅ **Tableau de Bord** : Corbeilles et statistiques en temps réel
- ✅ **Gestion des Missions** : Recherche, consultation, acceptation/refus
- ✅ **Gestion des Photos** : Upload multi-étapes avec catégories
- ✅ **Traitement des Devis** : Saisie, validation et accord
- ✅ **Expertises** : Formulaires avant réparation, contradictoire, arbitrage
- ✅ **Rapports** : Génération et téléchargement
- ✅ **Factures** : Upload et gestion des factures de réparation
- ✅ **Notes d'Honoraires** : Création et suivi
- ✅ **Notifications** : Temps réel avec WebSocket
- ✅ **Multilinguisme** : Support complet Français/Arabe

---

## 🏗️ Architecture Technique

```
┌─────────────────────────────────────────────────────────────┐
│                    SI Expert Frontend                      │
├─────────────────────────────────────────────────────────────┤
│  Presentation Layer (React Components)                       │
│  ┌─────────────┬─────────────┬─────────────┬─────────────┐  │
│  │ Dashboard   │ Missions    │ Photos      │ Devis       │  │
│  │ Page        │ Page        │ Components  │ Components  │  │
│  └─────────────┴─────────────┴─────────────┴─────────────┘  │
├─────────────────────────────────────────────────────────────┤
│  State Management (Context + Hooks)                         │
│  ┌─────────────┬─────────────┬─────────────┬─────────────┐  │
│  │ AuthContext │ NotifCtx    │ ThemeCtx    │ CustomHooks │  │
│  └─────────────┴─────────────┴─────────────┴─────────────┘  │
├─────────────────────────────────────────────────────────────┤
│  Service Layer (API Client)                                 │
│  ┌─────────────┬─────────────┬─────────────┬─────────────┐  │
│  │ missionsAPI │ photosAPI   │ devisAPI    │ notifAPI    │  │
│  └─────────────┴─────────────┴─────────────┴─────────────┘  │
├─────────────────────────────────────────────────────────────┤
│  Backend API (REST Endpoints)                               │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │              SI Expert Backend API                     │  │
│  └─────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 🎨 Technologies Utilisées

- **Framework** : React 18.2 avec hooks et fonctionnels
- **Build Tool** : Vite 5.0 pour développement ultra-rapide
- **Styling** : TailwindCSS 3.4 avec design system personnalisé
- **Routing** : React Router v6 avec routes protégées
- **State Management** : Context API pour auth et notifications
- **HTTP Client** : Axios avec intercepteurs JWT
- **Internationalisation** : react-i18next (Français/Arabe)
- **Icons** : Lucide React
- **Forms** : React Hook Form avec validation
- **UI Components** : Composants personnalisés réutilisables
- **WebSocket** : Pour notifications en temps réel

---

## 🚀 Démarrage Rapide

### 📋 Prérequis

- **Node.js** 18+ et npm 9+
- **Backend SI Expert** démarré sur http://localhost:8081
- **IDE** : VS Code ou IntelliJ IDEA

### 🔧 Installation

```bash
# Cloner le projet
git clone https://github.com/siexpert/si-expert-frontend.git
cd si-expert-frontend

# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env

# Configurer les variables d'environnement
nano .env
```

### ⚙️ Configuration

Créer un fichier `.env` à la racine :

```properties
# API Configuration
VITE_API_BASE_URL=http://localhost:8081/api
VITE_APP_NAME=SI Expert
VITE_APP_VERSION=1.0.0

# WebSocket Configuration
VITE_WS_URL=ws://localhost:8081/ws

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_DEBUG=true

# File Upload
VITE_MAX_FILE_SIZE=10485760
VITE_ALLOWED_FILE_TYPES=pdf,jpg,jpeg,png,doc,docx
```

### 🚀 Lancer l'Application

```bash
# Mode développement
npm run dev

# Mode preview (production)
npm run build
npm run preview

# Analyse du bundle
npm run build -- --analyze
```

L'application sera disponible sur : **http://localhost:5173**

### 🔑 Comptes de Test

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@siexpert.com | admin123 |
| Expert | expert@siexpert.com | expert123 |
| Gestionnaire | gestionnaire@siexpert.com | gestionnaire123 |

---

## 📁 Structure du Projet

```
si-expert-frontend/
├── public/
│   ├── index.html                     # Page HTML principale
│   ├── favicon.ico                    # Favicon
│   ├── logo.png                       # Logo application
│   └── locales/                       # Fichiers de traduction
│       ├── ar.json                    # Traductions arabe
│       └── fr.json                    # Traductions française
├── src/
│   ├── components/                     # Composants réutilisables
│   │   ├── ui/                        # Composants UI de base
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Table.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Badge.jsx
│   │   │   └── index.js
│   │   ├── forms/                     # Composants de formulaire
│   │   │   ├── MissionForm.jsx
│   │   │   ├── DevisForm.jsx
│   │   │   ├── ExpertiseForm.jsx
│   │   │   └── PhotoUpload.jsx
│   │   ├── layout/                    # Composants de layout
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── Layout.jsx
│   │   └── common/                    # Composants communs
│   │       ├── Loading.jsx
│   │       ├── ErrorBoundary.jsx
│   │       ├── ProtectedRoute.jsx
│   │       └── Notification.jsx
│   ├── pages/                          # Pages principales
│   │   ├── DashboardPage.jsx           # Tableau de bord
│   │   ├── MissionsPage.jsx            # Liste missions
│   │   ├── MissionDetailPage.jsx      # Détail mission
│   │   ├── CreateMissionPage.jsx       # Création mission
│   │   ├── NotesPage.jsx               # Notes d'honoraires
│   │   ├── FacturesReparationPage.jsx  # Factures réparation
│   │   ├── AnalyticsDashboardPage.jsx  # Analytics
│   │   ├── NotificationsPage.jsx       # Notifications
│   │   ├── GarageManagementPage.jsx    # Gestion garages
│   │   ├── UserManagementPage.jsx      # Gestion utilisateurs
│   │   ├── SecurityToolsPage.jsx       # Outils sécurité
│   │   ├── AccessDeniedPage.jsx        # Accès refusé
│   │   └── NotFoundPage.jsx            # Page 404
│   ├── context/                        # Contextes React
│   │   ├── AuthContext.jsx             # Authentification
│   │   ├── NotificationContext.jsx     # Notifications
│   │   ├── ThemeContext.jsx            # Thème
│   │   └── index.js                    # Export des contextes
│   ├── hooks/                          # Hooks personnalisés
│   │   ├── useAuth.js                  # Hook authentification
│   │   ├── useNotifications.js          # Hook notifications
│   │   ├── useLocalStorage.js          # Hook localStorage
│   │   ├── useDebounce.js              # Hook debounce
│   │   └── useWebSocket.js             # Hook WebSocket
│   ├── api/                            # Appels API
│   │   ├── index.js                    # Configuration Axios
│   │   ├── authAPI.js                  # API authentification
│   │   ├── missionsAPI.js              # API missions
│   │   ├── photosAPI.js                # API photos
│   │   ├── devisAPI.js                 # API devis
│   │   ├── rapportsAPI.js              # API rapports
│   │   ├── facturesReparationAPI.js    # API factures
│   │   ├── notificationsAPI.js         # API notifications
│   │   ├── notesAPI.js                 # API notes
│   │   ├── garagesAPI.js               # API garages
│   │   └── usersAPI.js                 # API utilisateurs
│   ├── utils/                          # Utilitaires
│   │   ├── constants.js                # Constantes
│   │   ├── helpers.js                  # Fonctions utilitaires
│   │   ├── formatters.js               # Formateurs
│   │   ├── validators.js               # Validateurs
│   │   └── storage.js                  # Gestion stockage
│   ├── styles/                         # Styles globaux
│   │   ├── globals.css                 # Styles globaux
│   │   ├── components.css              # Styles composants
│   │   ├── variables.css               # Variables CSS
│   │   └── animations.css              # Animations
│   ├── i18n/                           # Configuration i18n
│   │   ├── index.js                    # Configuration principale
│   │   ├── ar.json                     # Traductions arabe
│   │   └── fr.json                     # Traductions française
│   ├── App.jsx                         # Composant racine
│   ├── main.jsx                        # Point d'entrée
│   └── index.css                       # Styles principaux
├── tests/                              # Tests
│   ├── __mocks__/                      # Mocks
│   ├── components/                     # Tests composants
│   ├── pages/                          # Tests pages
│   ├── hooks/                          # Tests hooks
│   └── utils/                          # Tests utilitaires
├── .env.example                        # Exemple variables env
├── .gitignore                          # Fichiers ignorés
├── package.json                        # Dépendances npm
├── vite.config.js                      # Configuration Vite
├── tailwind.config.js                  # Configuration Tailwind
├── postcss.config.js                   # Configuration PostCSS
├── eslint.config.js                    # Configuration ESLint
├── prettier.config.js                  # Configuration Prettier
└── README.md                           # Documentation
```

---

## 🎨 Composants

### 🧩 Composants UI de Base

#### Button.jsx
```jsx
export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  loading = false, 
  disabled = false, 
  onClick, 
  ...props 
}) => {
  const baseClasses = 'btn';
  const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    outline: 'btn-outline',
    danger: 'btn-danger'
  };
  const sizeClasses = {
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg'
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading && <span className="loading-spin" />}
      {children}
    </button>
  );
};
```

#### Modal.jsx
```jsx
export const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal modal-${size}`} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button className="btn btn-sm btn-outline" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );
};
```

### 📋 Composants de Formulaire

#### MissionSearchForm.jsx
```jsx
export const MissionSearchForm = ({ onSearch, loading }) => {
  const { t } = useTranslation();
  const [filters, setFilters] = useState({
    dateDu: '',
    dateAu: '',
    referenceSinistre: '',
    numeroPolice: '',
    parcours: '',
    statut: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(filters);
  };

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <div className="form-grid">
        <div className="form-group">
          <label>{t('missions.search.date_du')}</label>
          <input
            type="date"
            value={filters.dateDu}
            onChange={(e) => setFilters(prev => ({ ...prev, dateDu: e.target.value }))}
          />
        </div>
        {/* Autres champs */}
      </div>
      <div className="form-actions">
        <Button type="submit" loading={loading}>
          <Search size={16} />
          {t('common.search')}
        </Button>
      </div>
    </form>
  );
};
```

---

## 🌐 API Integration

### 🔧 Configuration Axios

```javascript
// src/api/index.js
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour gérer les erreurs 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### 📡 API Services

#### missionsAPI.js
```javascript
export const missionsAPI = {
  // Rechercher des missions
  rechercher: (params) => api.get('/missions', { params }),
  
  // Détail d'une mission
  getMission: (id) => api.get(`/missions/${id}`),
  
  // Accepter une mission
  accepter: (id, signaler = false) => 
    api.post(`/missions/${id}/accepter`, { signaler }),
  
  // Refuser une mission
  refuser: (id, motif) => 
    api.post(`/missions/${id}/refuser`, { motif }),
  
  // Dashboard corbeilles
  getNouvelles: () => api.get('/missions/dashboard/nouvelles'),
  getNonCloturees: () => api.get('/missions/dashboard/non-cloturees'),
  getRefusees: () => api.get('/missions/dashboard/refusees'),
  getEnCarence: () => api.get('/missions/dashboard/en-carence'),
};
```

#### photosAPI.js
```javascript
export const photosAPI = {
  // Lister les photos d'une mission
  getPhotos: (missionId, stage) => 
    api.get(`/missions/${missionId}/photos`, { params: { stage } }),
  
  // Upload une photo
  upload: (missionId, formData) => 
    api.post(`/missions/${missionId}/photos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  // Télécharger une photo
  download: (missionId, photoId) => 
    api.get(`/missions/${missionId}/photos/${photoId}/download`, {
      responseType: 'blob',
    }),
};
```

---

## 🔐 Authentification

### 🔑 Contexte d'Authentification

```jsx
// src/context/AuthContext.jsx
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authAPI.login(email, password);
      const { token, user: userData } = response.data.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Erreur de connexion' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
    isAuthenticated: !!user,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
```

### 🛡️ Routes Protégées

```jsx
// src/components/ProtectedRoute.jsx
export const ProtectedRoute = ({ children, requiredRoles = [] }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="loading-page"><span className="loading-spin" /></div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRoles.length > 0 && !requiredRoles.includes(user?.role)) {
    return <Navigate to="/403" replace />;
  }

  return children;
};
```

---

## 🌍 Internationalisation

### 🌐 Configuration i18n

```javascript
// src/i18n/index.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import ar from '../public/locales/ar.json';
import fr from '../public/locales/fr.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      ar: { translation: ar },
      fr: { translation: fr }
    },
    lng: 'fr', // langue par défaut
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
```

### 📝 Fichiers de Traduction

#### fr.json
```json
{
  "common": {
    "search": "Rechercher",
    "add": "Ajouter",
    "edit": "Modifier",
    "delete": "Supprimer",
    "save": "Enregistrer",
    "cancel": "Annuler",
    "loading": "Chargement...",
    "error": "Erreur",
    "success": "Succès"
  },
  "missions": {
    "title": "Missions",
    "subtitle": "Gestion de vos dossiers d'expertise",
    "new": "Nouvelle mission",
    "accepted": "Acceptée",
    "refused": "Refusée",
    "in_progress": "En cours",
    "closed": "Clôturée"
  },
  "dashboard": {
    "title": "Tableau de bord",
    "new_missions": "Nouvelles missions",
    "unclosed_missions": "Missions non clôturées",
    "refused_missions": "Missions refusées",
    "overdue_missions": "Missions en carence"
  }
}
```

#### ar.json
```json
{
  "common": {
    "search": "بحث",
    "add": "إضافة",
    "edit": "تعديل",
    "delete": "حذف",
    "save": "حفظ",
    "cancel": "إلغاء",
    "loading": "جاري التحميل...",
    "error": "خطأ",
    "success": "نجاح"
  },
  "missions": {
    "title": "المهام",
    "subtitle": "إدارة ملفات الخبرة",
    "new": "مهمة جديدة",
    "accepted": "مقبولة",
    "refused": "مرفوضة",
    "in_progress": "جارية",
    "closed": "مغلقة"
  },
  "dashboard": {
    "title": "لوحة التحكم",
    "new_missions": "المهام الجديدة",
    "unclosed_missions": "المهام غير المغلقة",
    "refused_missions": "المهام المرفوضة",
    "overdue_missions": "المهام المتأخرة"
  }
}
```

### 🔄 Utilisation dans les Composants

```jsx
import { useTranslation } from 'react-i18next';

export const DashboardPage = () => {
  const { t, i18n } = useTranslation();
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');

  return (
    <div className="page" style={{ direction: langIsAr ? 'rtl' : 'ltr' }}>
      <h1>{t('dashboard.title')}</h1>
      <p>{t('dashboard.subtitle')}</p>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{t('dashboard.new_missions')}</h3>
          <span className="stat-number">{nouvellesCount}</span>
        </div>
      </div>
    </div>
  );
};
```

---

## 🎨 Design System

### 🎨 Configuration TailwindCSS

```javascript
// tailwind.config.js
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        secondary: {
          50: '#f8fafc',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
        },
        success: {
          50: '#f0fdf4',
          500: '#22c55e',
          600: '#16a34a',
        },
        danger: {
          50: '#fef2f2',
          500: '#ef4444',
          600: '#dc2626',
        },
        warning: {
          50: '#fffbeb',
          500: '#f59e0b',
          600: '#d97706',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        arabic: ['Noto Sans Arabic', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
```

### 🎨 Variables CSS

```css
/* src/styles/variables.css */
:root {
  /* Colors */
  --primary: 59 130 246;
  --secondary: 100 116 139;
  --success: 34 197 94;
  --danger: 239 68 68;
  --warning: 245 158 11;
  
  /* Spacing */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  
  /* Typography */
  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-md: 1rem;
  --font-size-lg: 1.125rem;
  --font-size-xl: 1.25rem;
  
  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  
  /* Border Radius */
  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;
  --radius-xl: 0.75rem;
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  :root {
    --bg-primary: 17 24 39;
    --bg-secondary: 31 41 55;
    --text-primary: 243 244 246;
    --text-secondary: 156 163 175;
  }
}
```

---

## 📊 Pages et Fonctionnalités

### 🏠 DashboardPage.jsx

```jsx
export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');
  
  const [stats, setStats] = useState({
    nouvelles: 0,
    non_cloturees: 0,
    refusees: 0,
    en_carence: 0,
    notes: 0
  });
  
  const [recentNotifications, setRecentNotifications] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [nouvelles, nonCloturees, refusees, enCarence, notifications] = await Promise.all([
        missionsAPI.getNouvelles(),
        missionsAPI.getNonCloturees(),
        missionsAPI.getRefusees(),
        missionsAPI.getEnCarence(),
        notificationsAPI.getUnreadCount()
      ]);

      setStats({
        nouvelles: nouvelles.data.data.length,
        non_cloturees: nonCloturees.data.data.length,
        refusees: refusees.data.data.length,
        en_carence: enCarence.data.data.length,
        notes: notifications.data.data.count
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  return (
    <div className="page" style={{ direction: langIsAr ? 'rtl' : 'ltr' }}>
      <div className="page-header">
        <div>
          <h1>{t('dashboard.title')}</h1>
          <p>{t('dashboard.subtitle')}</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <StatCard
          title={t('dashboard.new_missions')}
          value={stats.nouvelles}
          icon={<Inbox size={24} />}
          color="blue"
          link="/missions?bucket=nouvelles"
        />
        <StatCard
          title={t('dashboard.unclosed_missions')}
          value={stats.non_cloturees}
          icon={<Clock size={24} />}
          color="green"
          link="/missions?bucket=non_cloturees"
        />
        <StatCard
          title={t('dashboard.refused_missions')}
          value={stats.refusees}
          icon={<AlertTriangle size={24} />}
          color="red"
          link="/missions?bucket=refusees"
        />
        <StatCard
          title={t('dashboard.overdue_missions')}
          value={stats.en_carence}
          icon={<AlertCircle size={24} />}
          color="orange"
          link="/missions?bucket=en_carence"
        />
      </div>

      {/* Recent Missions */}
      <div className="card">
        <div className="card-header">
          <h2>{t('dashboard.recent_missions')}</h2>
          <Button variant="outline" size="sm">
            <ArrowRight size={16} />
            {t('common.view_all')}
          </Button>
        </div>
        <RecentMissionsTable />
      </div>
    </div>
  );
}
```

### 📋 MissionDetailPage.jsx

```jsx
export default function MissionDetailPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');
  
  const [mission, setMission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');

  useEffect(() => {
    loadMission();
  }, [id]);

  const loadMission = async () => {
    try {
      const response = await missionsAPI.getMission(id);
      setMission(response.data.data);
    } catch (error) {
      showError('Erreur lors du chargement de la mission');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-page"><span className="loading-spin" /></div>;
  }

  if (!mission) {
    return <div className="error-page">Mission non trouvée</div>;
  }

  return (
    <div className="page" style={{ direction: langIsAr ? 'rtl' : 'ltr' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>{t('missions.detail.title')} - {mission.numeroMission}</h1>
          <p>{t('missions.detail.subtitle')}</p>
        </div>
        <div className="page-actions">
          {mission.statut === 'NOUVELLE' && (
            <>
              <Button onClick={() => handleAccept()}>
                <CheckCircle size={16} />
                {t('missions.accept')}
              </Button>
              <Button variant="danger" onClick={() => handleRefuse()}>
                <X size={16} />
                {t('missions.refuse')}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Mission Info */}
      <div className="card">
        <div className="card-header">
          <h2>{t('missions.info.title')}</h2>
        </div>
        <MissionInfo mission={mission} />
      </div>

      {/* Tabs */}
      <div className="tabs">
        <div className="tab-list">
          {['info', 'photos', 'devis', 'expertise', 'rapports', 'notes'].map(tab => (
            <button
              key={tab}
              className={`tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {t(`missions.tabs.${tab}`)}
            </button>
          ))}
        </div>
        
        <div className="tab-content">
          {activeTab === 'photos' && <PhotosTab missionId={id} />}
          {activeTab === 'devis' && <DevisTab missionId={id} />}
          {activeTab === 'expertise' && <ExpertiseTab missionId={id} />}
          {activeTab === 'rapports' && <RapportsTab missionId={id} />}
          {activeTab === 'notes' && <NotesTab missionId={id} />}
        </div>
      </div>
    </div>
  );
}
```

---

## 🧪 Tests

### 🧪 Configuration des Tests

```javascript
// vitest.config.js
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    globals: true,
  },
});
```

### 📊 Tests de Composants

```javascript
// tests/components/Button.test.jsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../src/components/ui/Button';

describe('Button', () => {
  it('renders with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('shows loading state', () => {
    render(<Button loading>Click me</Button>);
    expect(screen.getByText('Click me')).toBeDisabled();
    expect(screen.getByRole('button')).toContainHTML('loading-spin');
  });
});
```

### 📊 Tests d'Intégration

```javascript
// tests/pages/DashboardPage.test.jsx
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import DashboardPage from '../src/pages/DashboardPage';
import { AuthProvider } from '../src/context/AuthContext';

// Mock API
vi.mock('../src/api/missionsAPI', () => ({
  missionsAPI: {
    getNouvelles: vi.fn().mockResolvedValue({
      data: { data: [{ id: 1, numeroMission: 'MIS-001' }] }
    }),
    getNonCloturees: vi.fn().mockResolvedValue({ data: { data: [] } }),
    getRefusees: vi.fn().mockResolvedValue({ data: { data: [] } }),
    getEnCarence: vi.fn().mockResolvedValue({ data: { data: [] } }),
  }
}));

describe('DashboardPage', () => {
  it('renders dashboard with stats', async () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <DashboardPage />
        </AuthProvider>
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Tableau de bord')).toBeInTheDocument();
      expect(screen.getByText('Nouvelles missions')).toBeInTheDocument();
    });
  });
});
```

---

## 📦 Déploiement

### 🏗️ Build pour Production

```bash
# Build optimisé
npm run build

# Analyse du bundle
npm run build -- --analyze

# Preview du build
npm run preview
```

### 🐳 Docker

#### Dockerfile
```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### nginx.conf
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gestion du routing React
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache des assets statiques
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API proxy (optionnel)
    location /api {
        proxy_pass http://backend:8081;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### ☁️ Déploiement sur Vercel

```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel --prod

# Configuration vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "framework": "vite",
  "env": {
    "VITE_API_BASE_URL": "@api_base_url"
  }
}
```

### 📊 Monitoring

#### Configuration Analytics
```javascript
// src/utils/analytics.js
export const initAnalytics = () => {
  if (import.meta.env.VITE_ENABLE_ANALYTICS === 'true') {
    // Initialisation Google Analytics ou autre
    gtag('config', import.meta.env.VITE_GA_ID);
  }
};

export const trackEvent = (eventName, parameters) => {
  if (import.meta.env.VITE_ENABLE_ANALYTICS === 'true') {
    gtag('event', eventName, parameters);
  }
};
```

---

## 🔧 Dépannage

### 🐛 Problèmes Communs

#### **Problème de CORS**
```javascript
// vite.config.js
export default {
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        secure: false,
      },
    },
  },
};
```

#### **Problème de Routage**
```javascript
// main.jsx
import { BrowserRouter } from 'react-router-dom';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
```

#### **Problème de Build**
```bash
# Nettoyer les dépendances
rm -rf node_modules package-lock.json
npm install

# Vérifier les erreurs TypeScript
npm run type-check

# Analyser le bundle
npm run build -- --analyze
```

### 📞 Support

Pour toute question technique :

- **Documentation** : [docs.siexpert.com](https://docs.siexpert.com)
- **Issues** : [GitHub Issues](https://github.com/siexpert/si-expert-frontend/issues)
- **Email** : frontend@siexpert.com

---

## 📄 Licence

Ce projet est sous licence **MIT License**.

---

**SI Expert Frontend** © 2024 - Tous droits réservés
