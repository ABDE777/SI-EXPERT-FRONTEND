# SI Expert- Frontend

Interface utilisateur React pour le système de gestion d'expertise automobile SI Expert.

## 📋 Aperçu

Application web moderne et réactive construite avec React 19, Vite et React Router. Fournit une interface utilisateur complète pour que les experts automobiles gèrent leurs missions, téléchargent des photos, créent des devis et suivent les flux de travail.

## 🏗 Architecture

- **Framework**: React 19.2.4
- **Outil de Build**: Vite 8.0.0-beta.13 (avec remplacement de module à chaud)
- **Routage**: React Router DOM 7.13.1
- **Client HTTP**: Axios 1.13.6
- **Icônes**: Lucide React 0.577.0
- **i18n**: React i18next 16.5.8 (support multi-langues)
- **Style**: CSS personnalisé avec système de design moderne

## 🚀 Fonctionnalités

### Modules d'Interface Utilisateur

#### 🔐 Authentification
- Page de connexion avec email/mot de passe
- Gestion des tokens JWT
- Rafraîchissement automatique du token sur 401
- Routes protégées avec gardes d'authentification
- Persistance de session via localStorage

#### 📊 Tableau de Bord (`/dashboard`)
- Aperçu des statistiques de missions
- Quatre cartes de métriques clés :
  - Nouvelles (nouvelles missions)
  - Acceptées (missions acceptées)
  - Refusées (missions refusées)
  - En Carence (missions en période de carence)
- Navigation rapide vers les listes de missions

#### 📁 Missions (`/missions`)
- **Vue Liste des Missions**
  - Filtrer par onglets de statut (Toutes, Nouvelles, Acceptées, En cours, Refusées, Cloturées)
  - Rechercher par référence sinistre
  - Trier par date, référence ou statut
  - Support de pagination
  - Boutons d'action rapide (Accepter/Refuser)
  
- **Page Détail Mission** (`/missions/:id`)
  - Affichage complet des informations de mission
  - Détails du véhicule (marque, modèle, année, plaque d'immatriculation)
  - Coordonnées de la partie assurée
  - Visualisation chronologique de la progression de la mission
  - Galerie photo avec capacité de téléchargement
  - Section de gestion des devis
  - Actions Accepter/Refuser avec validation
  - Badges et indicateurs de statut

#### 📸 Gestion des Photos
- Téléchargement multiple de photos avec drag & drop
- Aperçu avant téléchargement
- Vue galerie avec lightbox
- Fonctionnalité de suppression
- Compression automatique d'image
- Gestion des données EXIF

#### 💰 Devis
- Créer des devis de réparation
- Gestion des postes (pièces, main-d'œuvre, heures)
- Calcul de la TVA
- Estimation du total
- Flux d'approbation
- Aperçu PDF (futur)

#### 🔔 Notifications (`/notifications`)
- Liste de notifications en temps réel
- Badge de compteur non lu
- Marquer comme lu/non lu
- Tout marquer comme lu
- Filtrer par type
- Interrogation de rafraîchissement automatique

#### 💵 Notes d'Honoraires (`/notes`)
- Génération de notes d'honoraires professionnelles
- Voir toutes les notes
- Filtrer par mission
- Capacité d'export (futur)

### Internationalisation (i18n)

Prend en charge trois langues :
- 🇫🇷 Français (par défaut)
- 🇬🇧 Anglais
- 🇸🇦 Arabe (support RTL)

Sélecteur de langue disponible dans le menu utilisateur.

## 📁 Structure du Projet

```
si-expert-frontend/
├── public/                 # Assets statiques
│   ├── Logo.png
│   └── images/
├── src/
│   ├── api/               # Couche d'intégration API
│   │   └── index.js       # Configuration Axios + fonctions API
│   ├── assets/            # Assets de l'application
│   ├── components/        # Composants réutilisables
│   │   └── Layout.jsx     # Mise en page principale avec barre latérale
│   ├── context/           # Fournisseurs de Context React
│   │   ├── AuthContext.jsx    # État d'authentification
│   │   └── ThemeContext.jsx   # Thème UI (clair/sombre)
│   ├── i18n/              # Internationalisation
│   │   ├── locales/       # Fichiers de traduction
│   │   │   ├── fr.json
│   │   │   ├── en.json
│   │   │   └── ar.json
│   │   └── index.js       # Configuration i18n
│   ├── pages/             # Composants de page
│   │   ├── LoginPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── MissionsPage.jsx
│   │   ├── MissionDetailPage.jsx
│   │   ├── NotesPage.jsx
│   │   └── NotificationsPage.jsx
│   ├── App.jsx            # Composant principal de l'application & routage
│   ├── index.css          # Styles globaux
│   └── main.jsx           # Point d'entrée
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🔧 Configuration

### Variables d'Environnement

Créer un fichier `.env` dans le répertoire racine :

```
VITE_API_BASE_URL=http://localhost:8081/api
VITE_APP_NAME=SI Expert
VITE_APP_VERSION=1.0.0
```

### Configuration de l'API

L'URL de base de l'API est configurée dans `src/api/index.js` :

```
const API_BASE = 'http://localhost:8081/api';
```

Pour la production, mettez à jour cette valeur ou utilisez une variable d'environnement.

## 🛠 Installation & Setup

### Prérequis
- Node.js 18+ 
- npm 9+

### Installer les Dépendances

```
cd si-expert-frontend
npm install
```

### Serveur de Développement

```
# Démarrer le serveur de développement avec rechargement à chaud
npm run dev

# Spécifier hôte/port
npm run dev -- --host 0.0.0.0 --port 3000
```

Par défaut : `http://localhost:5173`

### Build pour la Production

```
# Build de production
npm run build

# Prévisualiser le build de production
npm run preview
```

Sortie : répertoire `dist/`

### Qualité du Code

```
# Exécuter ESLint
npm run lint

# Corriger les problèmes auto-fixables
npm run lint -- --fix
```

## 🎨 Composants UI

### Système de Mise en Page

L'application utilise une mise en page de barre latérale réactive :
- Menu de navigation rétractable
- En-tête avec informations utilisateur et notifications
- Navigation fil d'Ariane
- Conception réactive pour mobile

### Système de Design

**Palette de Couleurs :**
- Primaire : Bleu (#2563eb)
- Succès : Vert (#10b981)
- Avertissement : Amber (#f59e0b)
- Danger : Rouge (#ef4444)
- Neutre : Échelle de gris

**Typographie :**
- Famille de Police : Inter, system-ui
- Taille de Base : 16px
- Échelle : xs, sm, base, lg, xl, 2xl

### Bibliothèque d'Icones

Utilisation de [Lucide React](https://lucide.dev/react/) pour des icônes cohérentes et belles.

## 🔐 Flux d'Authentification

1. L'utilisateur entre ses identifiants sur `/login`
2. POST sur `/api/auth/login`
3. Le backend retourne un token JWT
4. Token stocké dans`localStorage`
5. Intercepteur Axios attache le token à toutes les requêtes
6. Les routes protégées vérifient l'authentification
7. En cas de 401, redirection vers la connexion

**Routes Protégées :**
```
<Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
  <Route index element={<Navigate to="/dashboard" replace />} />
  <Route path="dashboard" element={<DashboardPage />} />
  <Route path="missions" element={<MissionsPage />} />
  <Route path="missions/:id" element={<MissionDetailPage />} />
  <Route path="notes" element={<NotesPage />} />
  <Route path="notifications" element={<NotificationsPage />} />
</Route>
```

## 🌐 Internationalisation

### Utilisation dans les Composants

```
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t, i18n } = useTranslation();
  
  return (
    <div>
      <h1>{t('dashboard.title')}</h1>
      <button onClick={() => i18n.changeLanguage('en')}>English</button>
    </div>
  );
}
```

### Ajout de Nouvelles Traductions

Modifier les fichiers de locale dans`src/i18n/locales/`:

**fr.json:**
```
{
  "dashboard": {
    "title": "Tableau de Bord",
    "nouvelles": "Nouvelles Missions"
  }
}
```

## 📡 Intégration API

Tous les appels API sont centralisés dans `src/api/index.js`:

```
// Exemple d'utilisation dans un composant
import { missionsAPI } from '@/api';

function MissionsPage() {
  const [missions, setMissions] = useState([]);
  
  useEffect(() => {
    missionsAPI.getMissions('NOUVELLE').then(res => {
      setMissions(res.data);
    });
  }, []);
}
```

### Fonctions API Disponibles

**Auth :**
- `authAPI.login(email, password)`

**Missions :**
- `missionsAPI.getCorbeilles()` - Statistiques du tableau de bord
- `missionsAPI.getMissions(statut)` - Liste des missions
- `missionsAPI.getMission(id)` - Mission unique
- `missionsAPI.rechercher(params)` - Recherche
- `missionsAPI.accepter(id)` - Accepter la mission
- `missionsAPI.refuser(id, motif)` - Refuser la mission

**Photos :**
- `photosAPI.getPhotos(missionId)`
- `photosAPI.upload(missionId, formData)`

**Devis :**
- `devisAPI.getDevis(missionId)`
- `devisAPI.createDevis(missionId, data)`
- `devisAPI.accorder(missionId, devisId)`

**Garages :**
- `garagesAPI.search(q)`
- `garagesAPI.getAll()`

**Notifications :**
- `notificationsAPI.getAll()`
- `notificationsAPI.getUnreadCount()`
- `notificationsAPI.markRead(id)`
- `notificationsAPI.markAllRead()`

**Notes :**
- `notesAPI.getMesNotes()`
- `notesAPI.create(missionId)`

## 🎯 Gestion d'État

### AuthContext

Fournit l'état d'authentification global :

```
const { isAuthenticated, user, login, logout } = useAuth();
```

**Méthodes :**
- `login(email, password)` - Authentifier l'utilisateur
- `logout()` - Effacer la session et rediriger vers la connexion

**État :**
- `isAuthenticated` - Booléen
- `user` - Objet utilisateur { id, email, nom, role }

## 🔄 Routage

### Structure des Routes

| Chemin | Composant | Description |
|------|-----------|-------------|
| `/login` | LoginPage | Authentification |
| `/` | Redirection | → /dashboard |
| `/dashboard` | DashboardPage | Aperçu des statistiques |
| `/missions` | MissionsPage | Liste des missions |
| `/missions/:id` | MissionDetailPage | Détails de la mission |
| `/notes` | NotesPage | Notes d'honoraires |
| `/notifications` | NotificationsPage | Notifications |

### Navigation

Navigation programmatique avec React Router :

```
import { useNavigate } from 'react-router-dom';

function MyComponent() {
  const navigate = useNavigate();
  
  const handleAccept = () => {
    navigate(`/missions/${missionId}`);
  };
}
```

## 📱 Design Réactif

Points de rupture :
- Mobile : < 640px
- Tablet : 640px - 1024px
- Desktop : > 1024px

Considérations mobile :
- Menu hamburger pour la navigation
- Tailles de boutons adaptées au toucher
- Galerie photo optimisée
- Tables simplifiées

## 🧪 Stratégie de Test

Aucune suite de tests configurée pour l'instant. Ajouts recommandés :

### Jest + React Testing Library

```
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

### Objectifs de Couverture de Tests
- Tests unitaires pour les fonctions utilitaires
- Tests de composants pour l'UI critique
- Tests d'intégration pour les appels API
- Tests E2E avec Cypress/Playwright

## 📦 Déploiement

### Optimisation du Build

Vite effectue automatiquement :
- Séparation de code par route
- Élagage de code inutilisé
- Minification de JS/CSS
- Optimisation des actifs

### Options d'Hébergement

**Hébergement statique :**
Uploader le dossier `dist/` sur :
- Netlify
- Vercel
- AWS S3 + CloudFront
- Firebase Hosting

**Docker :**
```
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
FROM nginx:alpine
COPY --from=0 /app/dist /usr/share/nginx/html
```

### Builds Spécifiques à l'Environnement

```
# Développement
npm run dev

# Staging
VITE_API_BASE_URL=https://staging-api.siexpert.com npm run build

# Production
VITE_API_BASE_URL=https://api.siexpert.com npm run build
```

## 🐛 Débogage

### Outils de Développement React

Installer l'extension de navigateur [React Developer Tools](https://react.dev/learn/react-developer-tools).

### Requêtes Réseau

Vérifier l'onglet Network dans les outils de développement du navigateur :
- Charges utiles de requêtes/réponses
- En-têtes (vérifier l'en-tête Authorization)
- Codes de statut

### Problèmes Communs

**Page blanche après build :**
- Vérifier que `VITE_API_BASE_URL` est correct
- Vérifier que le backend est en cours d'exécution
- Vérifier la console du navigateur pour les erreurs

**401 Unauthorized :**
- Token expiré → se reconnecter
- Token non attaché → vérifier localStorage
- Problème CORS → vérifier la configuration CORS du backend

**Échec du téléchargement de photo :**
- Taille de fichier dépassant la limite (10MB)
- Type de fichier invalide
- Point de terminaison backend hors ligne

## 🔧 Configuration ESLint

La configuration actuelle impose :
- Règles des Hooks React
- Aucune importation inutilisée
- Formatage cohérent
- Meilleures pratiques

Personnaliser dans `eslint.config.js`.

## 📈 Optimisations de Performance

Implémentées :
- ✅ Chargement différé des routes
- ✅ Mémorisation avec React.memo
- ✅ Entrées de recherche débordées
- ✅ Défilement virtuel pour de grandes listes (futur)
- ✅ Chargement différé des images

## 🎨 Personnalisation

### Ajout de Nouvelles Pages

1. Créer un composant de page dans `src/pages/`
2. Ajouter une route dans `App.jsx`
3. Ajouter un lien de navigation dans `Layout.jsx`
4. Ajouter des traductions aux fichiers de locale

### Modification des Couleurs du Thème

Modifier les variables CSS dans `index.css` :

```
:root {
  --primary-color: #2563eb;
  --success-color: #10b981;
  /* ... */
}
```

## 📝 Guide de Style du Code

**Conventions de Nommage :**
- Composants : PascalCase (ex., `MissionDetailPage`)
- Utilitaires : camelCase (ex., `formatDate`)
- Constantes : UPPER_SNAKE_CASE (ex., `API_BASE_URL`)
- Fichiers : Correspondent au nom du composant (ex., `LoginPage.jsx`)

**Organisation des Fichiers :**
- Un composant par fichier
- Préférences d'export nommés
- Fichiers index pour les exports barils

**Commentaires :**
- JSDoc pour les fonctions complexes
- Commentaires en ligne pour "pourquoi", pas pour "quoi"

## 🌟 Améliorations Futures

Backlog Prioritaire :
- [ ] Basculer en mode sombre
- [ ] Filtres avancés pour les missions
- [ ] Actions en masse (accepter/refuser plusieurs)
- [ ] Téléchargement de photos par glisser-déposer
- [ ] Mises à jour en temps réel avec WebSocket
- [ ] Mode hors ligne avec service workers
- [ ] Capacités PWA
- [ ] Export vers PDF/Excel
- [ ] Tableaux et tableau de bord d'analyse
- [ ] Paramètres de profil utilisateur
- [ ] Fonctionnalité de changement de mot de passe
- [ ] Authentification à deux facteurs
- [ ] Visionneuse de journal d'audit

## 📄 Licence

Propriétaire - Projet SI Expert

## 👥 Support

Pour les problèmes de frontend ou les demandes de fonctionnalités, contactez l'équipe de développement.

## 🙏 Remerciements

Construit avec :
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [React Router](https://reactrouter.com/)
- [Axios](https://axios-http.com/)
- [Lucide Icons](https://lucide.dev/)
- [i18next](https://www.i18next.com/)
