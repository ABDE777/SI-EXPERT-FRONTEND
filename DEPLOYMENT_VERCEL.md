# 🚀 Déploiement du Frontend sur Vercel

## 📋 Vue d'ensemble

Guide complet pour déployer le frontend SI Expert (React + Vite) sur **Vercel** avec le backend sur Render.com.

---

## ✅ Prérequis

- [x] Backend déployé sur Render.com
- [x] Compte GitHub
- [x] Compte Vercel (gratuit)
- [x] Node.js installé localement

---

## 🔧 ÉTAPE 1: Configurer l'URL du backend

### 1.1 Créer le fichier `.env.production`

À la racine du frontend (`si-expert-frontend/`) :

```env
VITE_API_BASE_URL=https://si-expert-backend.onrender.com/api
```

**Remplace** `si-expert-backend.onrender.com` par l'URL réelle de ton backend Render.

### 1.2 Fichier `.env` local (développement)

Garde ton fichier `.env` actuel pour le dev local :

```env
VITE_API_BASE_URL=http://localhost:8081/api
```

---

## 📦 ÉTAPE 2: Pousser vers GitHub

### 2.1 Initialiser Git (si pas déjà fait)

```powershell
cd c:\xampp\htdocs\STAEG\si-expert-frontend

# Si Git n'est pas initialisé
git init

# Ajouter tous les fichiers
git add .

# Commit
git commit -m "Ready for Vercel deployment"

# Ajouter le remote (remplace TON_COMPTE par ton username)
git remote add origin https://github.com/TON_COMPTE/si-expert-frontend.git

# Renommer la branche
git branch -M main

# Pousser vers GitHub
git push -u origin main
```

### 2.2 Créer le repository GitHub

1. Va sur https://github.com/new
2. Nom: `si-expert-frontend`
3. Public ou Privé
4. Ne pas initialiser avec README

---

## 🌐 ÉTAPE 3: Créer un compte Vercel

### 3.1 Inscription

1. Rend-toi sur https://vercel.com
2. Clique sur **"Sign Up"**
3. Inscris-toi avec **GitHub** (recommandé)
4. Confirme ton email

---

## 🎯 ÉTAPE 4: Déployer sur Vercel

### 4.1 Importer le projet

1. Dashboard Vercel → Clique sur **"Add New..."** → **"Project"**
2. Dans **"Import Git Repository"**, trouve `si-expert-frontend`
3. Clique **"Import"**

### 4.2 Configurer le projet

**Framework Preset**: Vite (détecté automatiquement) ✓

**Build Command**: `npm run build` ✓

**Output Directory**: `dist` ✓

**Install Command**: `npm install` ✓

### 4.3 Variables d'environnement

Clique sur **"Environment Variables"** → **"Add Variable"** :

| Name | Value | Description |
|------|-------|-------------|
| `VITE_API_BASE_URL` | `https://si-expert-backend.onrender.com/api` | URL du backend |

**⚠️ Important :** Ajoute cette variable pour **Production**, **Preview**, et **Development**.

### 4.4 Déployer

Clique sur **"Deploy"**

---

## ⏳ ÉTAPE 5: Suivi du déploiement

### 5.1 Build en cours (2-3 minutes)

Vercel va exécuter :

```bash
# 1. Installation des dépendances
npm install

# 2. Build Vite
npm run build

# 3. Déploiement automatique
```

### 5.2 Vérifier les logs

Dans le dashboard du projet :
- Onglet **"Deployments"**
- Clique sur le déploiement en cours
- Voir les logs en temps réel

---

## ✅ ÉTAPE 6: Vérifier le déploiement

### 6.1 URL de production

Une fois déployé, Vercel affiche :

```
🎉 Congratulations! Your deployment is ready!

https://si-expert-frontend.vercel.app
```

### 6.2 Tester l'application

1. Ouvre : `https://si-expert-frontend.vercel.app`
2. Teste le login avec :
   - Email: `expert@siexpert.com`
   - Password: `Expert123!`

### 6.3 Vérifier la connexion API

Ouvre la console navigateur (F12) :
- Vérifie qu'il n'y a pas d'erreurs CORS
- Les requêtes API doivent pointer vers `https://si-expert-backend.onrender.com/api`

---

## 🔗 URLs après déploiement

| Service | URL |
|---------|-----|
| **Frontend** | `https://si-expert-frontend.vercel.app` |
| **Backend API** | `https://si-expert-backend.onrender.com` |
| **Swagger UI** | `https://si-expert-backend.onrender.com/swagger-ui.html` |
| **Database** | Neon.tech |

---

## 🔧 ÉTAPE 7: Personnaliser le domaine (Optionnel)

### 7.1 Ajouter un domaine personnalisé

1. Dashboard Vercel → Ton projet → **"Settings"**
2. **"Domains"** → **"Add"**
3. Entre ton domaine : `siexpert.com` ou `app.siexpert.com`
4. Suis les instructions DNS

### 7.2 Configuration DNS

Chez ton registrar (OVH, GoDaddy, etc.) :

**Pour un sous-domaine (app.siexpert.com) :**
```
Type: CNAME
Name: app
Value: cname.vercel-dns.com
TTL: Auto
```

**Pour un domaine nu (siexpert.com) :**
```
Type: A
Name: @
Value: 76.76.21.21
TTL: 3600

Type: TXT
Name: _vercel
Value: vercel=xxx (fourni par Vercel)
```

---

## 🔄 ÉTAPE 8: Mises à jour futures

### Déploiement automatique

À chaque push sur `main`, Vercel re-déploie automatiquement :

```bash
# 1. Faire les modifications
# 2. Commiter
git add .
git commit -m "Fix: description"

# 3. Pousser
git push origin main

# 4. Vercel déploie automatiquement !
```

### Build de test (preview)

Pour les pull requests, Vercel crée un environnement de preview :
- URL unique pour chaque PR
- Permet de tester avant merge

---

## 🐛 Dépannage

### Problème: "API connection failed"

**Solution:**
1. Vérifie que `VITE_API_BASE_URL` est correct dans Vercel
2. Teste l'URL du backend directement :
   ```
   https://si-expert-backend.onrender.com/api/auth/login
   ```
3. Vérifie les erreurs CORS dans la console

### Problème: "Page blanche"

**Causes possibles:**
1. Erreur de build → Vérifie les logs Vercel
2. Routes React mal configurées → Le fichier `vercel.json` gère les rewrited
3. Variables d'env manquantes → Vérifie dans Settings → Environment Variables

### Problème: "404 on refresh"

**Solution:** 
Le fichier `vercel.json` configure les rewrited pour React Router. Vérifie qu'il est présent :

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

## 📊 Monitoring

### Dashboard Vercel

Accède à :
- **Analytics** : Traffic, performance
- **Speed Insights** : Core Web Vitals
- **Logs** : Erreurs runtime

### Vitesse de déploiement

- **Dev** : ~2-3 minutes
- **Prod** : ~3-5 minutes
- **Preview** : ~2-3 minutes

---

## 💡 Astuces

### 1. Environnements multiples

Crée des variables différentes selon l'environment :

```bash
# Development (local)
VITE_API_BASE_URL=http://localhost:8081/api

# Preview (PR)
VITE_API_BASE_URL=https://si-expert-backend-preview.onrender.com/api

# Production
VITE_API_BASE_URL=https://si-expert-backend.onrender.com/api
```

### 2. Build preview

Teste le build localement avant de pousser :

```bash
npm run build
npm run preview
```

### 3. Cache Vercel

Vercel cache automatiquement `node_modules`. Pour forcer un rebuild :
- Settings → Deployments → **"Redeploy"**

---

## 📝 Checklist de déploiement

- [ ] Fichier `.env.production` créé avec l'URL du backend
- [ ] Code poussé vers GitHub
- [ ] Projet importé sur Vercel
- [ ] Variable `VITE_API_BASE_URL` configurée
- [ ] Build terminé avec succès
- [ ] Application accessible
- [ ] Login fonctionnel
- [ ] Pas d'erreurs CORS
- [ ] Domaine personnalisé (optionnel)

---

## 🎉 Félicitations !

Ton frontend SI Expert est déployé sur **Vercel** et connecté au backend sur **Render.com** !

### Architecture finale :

```
┌─────────────────────────────────────┐
│  Frontend (React + Vite)            │
│  https://si-expert-frontend.vercel.app │
└──────────────┬──────────────────────┘
               │
               │ HTTP/REST API
               ▼
┌─────────────────────────────────────┐
│  Backend (Spring Boot)              │
│  https://si-expert-backend.onrender.com │
└──────────────┬──────────────────────┘
               │
               │ PostgreSQL
               ▼
┌─────────────────────────────────────┐
│  Database (Neon.tech)               │
│  neondb                             │
└─────────────────────────────────────┘
```

---

## 📚 Ressources

- **Vercel Docs**: https://vercel.com/docs
- **Vite Deployment**: https://vitejs.dev/guide/static-deploy.html
- **React Router**: https://reactrouter.com/
- **Support Vercel**: https://vercel.com/support

---

**Prochaine étape:** Profiter de ton application en production ! 🎊
