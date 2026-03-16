# SI Expert Frontend - Guide de Développement Local

## 🚀 Démarrage Rapide

### **Prérequis**
- Node.js 18+ installé
- npm ou yarn disponible
- Backend démarré sur `http://localhost:8081`

### **Installation**
```bash
cd si-expert-frontend
npm install
```

### **Démarrage**
```bash
# Développement
npm run dev

# Build production
npm run build

# Preview build
npm run preview
```

## 📁 Structure du Projet

```
src/
├── api/              # Configuration API
├── assets/           # Images, fonts, etc.
├── components/        # Composants réutilisables
├── config/           # Configuration globale
├── context/          # Contexte React
├── i18n/            # Internationalisation
├── pages/            # Pages de l'application
├── App.jsx           # Composant principal
├── main.jsx           # Point d'entrée
└── index.css         # Styles globaux
```

## 🔧 Configuration

### **Variables d'environnement**
Créer un fichier `.env` :
```
VITE_API_URL=http://localhost:8081/api
VITE_APP_NAME=SI Expert
VITE_APP_VERSION=1.0.0
```

### **Configuration API**
Dans `src/api/index.js` :
```javascript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081/api';
```

## 🎯 Fonctionnalités Principales

### **Pages**
- 🏠 **Dashboard** : Vue d'ensemble
- 📋 **Missions** : Gestion des missions
- 👥 **Utilisateurs** : Gestion des utilisateurs
- 🏪 **Garages** : Répertoire des garages
- 💰 **Factures** : Gestion financière
- 🔔 **Notifications** : Centre de notifications
- 📊 **Analytics** : Tableaux de bord
- ⚙️ **Sécurité** : Outils de sécurité

### **Composants**
- 🎨 **UI Components** : Material-UI
- 📝 **Forms** : Formulaires réutilisables
- 📊 **Charts** : Graphiques et statistiques
- 📱 **Layout** : Navigation et structure

## 🧪 Tests

### **Tests manuels**
```bash
# Démarrer l'application
npm run dev

# Tester dans le navigateur
# http://localhost:3000
```

### **Points de test**
- ✅ Connexion/déconnexion
- ✅ Navigation entre pages
- ✅ Création de mission
- ✅ Affichage des données
- ✅ Responsive design

## 🎨 Styles

### **CSS Architecture**
- `App.css` : Styles principaux
- `App-responsive.css` : Design responsive
- `index.css` : Styles globaux
- Material-UI : Thème configuré

### **Thème**
```javascript
// Dans src/config/theme.js
export const theme = {
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
};
```

## 🌐 Internationalisation

### **Langues disponibles**
- 🇫🇷 Français (défaut)
- 🇬🇧 Anglais
- 🇲🇦 Arabe

### **Utilisation**
```javascript
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
return <h1>{t('welcome')}</h1>;
```

## 📱 Responsive

### **Breakpoints**
- Mobile : < 600px
- Tablet : 600px - 960px
- Desktop : > 960px

### **Test**
```bash
# Ouvrir les outils de développement
# Tester sur différentes tailles d'écran
# Vérifier la navigation mobile
```

## 🔧 Dépannage

### **Problèmes courants**
- **API non joignable** : Vérifier backend sur 8081
- **CORS errors** : Vérifier configuration backend
- **Build échoue** : Vérifier les dépendances

### **Logs**
```bash
# Logs de développement
npm run dev

# Logs de build
npm run build
```

## 🚀 Déploiement (Futur)

Pour référence future, voici les étapes de déploiement :
1. **Build** : `npm run build`
2. **Upload** : Sur plateforme (Vercel, Netlify, etc.)
3. **Configuration** : Variables d'environnement
4. **DNS** : Configuration du domaine

---

🎯 **Prêt pour le développement local !**

**Lancez `npm run dev` et commencez à développer !** 🚀
