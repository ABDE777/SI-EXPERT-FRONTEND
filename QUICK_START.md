# 🚀 Guide Rapide - Déploiement Vercel

## ⚡ En 5 minutes

### 1️⃣ Configurer l'URL du backend (30 sec)

Crée le fichier `.env.production` :

```env
VITE_API_BASE_URL=https://si-expert-backend.up.railway.app/api
```

**Remplace** par l'URL réelle de ton backend Railway.

### 2️⃣ Pousser vers GitHub (2 min)

```powershell
cd c:\xampp\htdocs\STAEG\si-expert-frontend

git init
git add .
git commit -m "Ready for Vercel deployment"

# Remplace TON_COMPTE par ton username GitHub
git remote add origin https://github.com/TON_COMPTE/si-expert-frontend.git
git branch -M main
git push -u origin main
```

### 3️⃣ Déployer sur Vercel (3 min)

1. **https://vercel.com** → Dashboard → **"Add New..."** → **"Project"**
2. Importe `si-expert-frontend` depuis GitHub
3. Configuration (automatique) :
   - **Framework**: Vite ✓
   - **Build Command**: `npm run build` ✓
   - **Output Directory**: `dist` ✓

4. Clique **Environment Variables** → Ajoute :
   ```
   VITE_API_BASE_URL=https://si-expert-backend.up.railway.app/api
   ```

5. Clique **"Deploy"**

### 4️⃣ Attendre le build (2-3 min)

Surveille les logs dans l'onglet **Deployments**

### 5️⃣ Tester (30 sec)

Une fois déployé :
```
https://si-expert-five.vercel.app
```

---

## ✅ URLs après déploiement

| Service | URL |
|---------|-----|
| **Frontend** | `https://si-expert-five.vercel.app` |
| **Backend** | `https://si-expert-backend.up.railway.app` |
| **Swagger** | `https://si-expert-backend.up.railway.app/swagger-ui.html` |

---

## 🔄 Mises à jour

À chaque push sur `main` :
```bash
git add .
git commit -m "Fix: description"
git push origin main
```

→ Vercel redéploie automatiquement !

---

## 📚 Documentation complète

Voir `DEPLOYMENT_VERCEL.md` pour le guide détaillé.
