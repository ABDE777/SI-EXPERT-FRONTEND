# 🎉 Backend déployé sur Railway !

## ✅ URL mise à jour

Ton backend est maintenant accessible à :

**Nouvelle URL du backend :**
```
https://si-expert-backend.up.railway.app
```

---

## 📝 Fichiers mis à jour

### Frontend (`.env.production`)
```env
VITE_API_BASE_URL=https://si-expert-backend.up.railway.app/api
```

---

## 🚀 Prochaine étape : Déployer le frontend sur Vercel

Maintenant que ton backend est sur Railway, déploie le frontend sur Vercel :

### 1. Pousser vers GitHub
```powershell
cd c:\xampp\htdocs\STAEG\si-expert-frontend

git add .
git commit -m "Update backend URL to Railway"
git push origin main
```

### 2. Déployer sur Vercel
1. Va sur https://vercel.com
2. Dashboard → **"Add New..."** → **"Project"**
3. Importe `si-expert-frontend`
4. Configure la variable d'environnement :
   ```
   VITE_API_BASE_URL=https://si-expert-backend.up.railway.app/api
   ```
5. Clique **"Deploy"**

### 3. Tester
Une fois déployé :
```
https://si-expert-frontend.vercel.app
```

---

## 🔗 URLs mises à jour

| Service | URL | Status |
|---------|-----|--------|
| **Frontend** | `https://si-expert-frontend.vercel.app` | ⏳ À déployer |
| **Backend API** | `https://si-expert-backend.up.railway.app` | ✅ Déployé sur Railway |
| **Swagger UI** | `https://si-expert-backend.up.railway.app/swagger-ui.html` | ✅ Disponible |
| **Database** | Neon.tech | ✅ Connecté |

---

## 🧪 Tester le backend Railway

### Swagger UI
Ouvre dans ton navigateur :
```
https://si-expert-backend.up.railway.app/swagger-ui.html
```

### Test de login avec curl
```bash
curl -X POST "https://si-expert-backend.up.railway.app/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "expert@siexpert.com",
    "password": "Expert123!"
  }'
```

### Vérifier la santé du backend
```bash
curl https://si-expert-backend.up.railway.app/actuator/health
```

---

## ⚙️ Configuration Railway

### Variables d'environnement sur Railway

Assure-toi d'avoir configuré ces variables dans Railway :

1. Ouvre ton projet Railway
2. Clique sur ton service
3. Va dans **"Variables"**
4. Ajoute :

```bash
SPRING_PROFILES_ACTIVE=prod
JWT_SECRET=SIExpertSecretKeyForJWTTokenGenerationMustBe256BitsLong2026
PORT=8080
UPLOAD_DIR=/opt/railway/uploads/photos
RAPPORTS_DIR=/opt/railway/uploads/rapports
DOCUMENTS_DIR=/opt/railway/uploads/documents
```

### Build Command sur Railway
```bash
./mvnw clean package -DskipTests
```

### Start Command sur Railway
```bash
java -jar target/*.jar
```

---

## 📊 Architecture finale

```
┌──────────────────────────────────────┐
│  Frontend (React + Vite)            │
│  Vercel                              │
│  vercel.app                          │
└───────────────┬──────────────────────┘
                │
                │ REST API
                ▼
┌──────────────────────────────────────┐
│  Backend (Spring Boot 3.3.5)        │
│  Railway                             │
│  railway.app                         │
└───────────────┬──────────────────────┘
                │
                │ PostgreSQL (SSL)
                ▼
┌──────────────────────────────────────┐
│  Database (Neon.tech)               │
│  neondb                              │
└──────────────────────────────────────┘
```

---

## 🎯 Checklist

- [x] Backend déployé sur Railway ✓
- [x] URL du backend mise à jour dans `.env.production` ✓
- [ ] Frontend poussé vers GitHub
- [ ] Frontend déployé sur Vercel
- [ ] Tests fonctionnels effectués

---

## 💡 Notes importantes

### Railway vs Render

**Railway avantages :**
- ✅ Déploiement plus rapide
- ✅ Meilleures performances
- ✅ Interface plus intuitive
- ✅ Variables d'env bien organisées

**Render avantages :**
- ✅ Free tier généreux
- ✅ Pas de carte bancaire requise

### SSL/HTTPS

Railway gère automatiquement :
- ✅ Certificats SSL
- ✅ HTTPS obligatoire
- ✅ Renewal automatique

### Port

Railway assigne automatiquement le port via la variable `$PORT`.
Ton `application.properties` utilise déjà :
```properties
server.port=${PORT:8081}
```
C'est parfait ! ✓

---

## 🐛 Dépannage

### Problème: "Cannot connect to backend"

**Solution:**
1. Vérifie que Railway a fini le déploiement
2. Regarde les logs Railway
3. Teste l'URL directement : `https://si-expert-backend.up.railway.app/api/auth/login`

### Problème: "CORS errors"

**Solution:**
Dans `SecurityConfig.java`, assure-toi d'avoir :
```java
.cors(cors -> cors.configurationSource(request -> {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(List.of("*")); // Ou ton domaine Vercel
    config.setAllowedMethods(List.of("*"));
    config.setAllowedHeaders(List.of("*"));
    return config;
}))
```

### Problème: "Upload directory not found"

**Solution:**
Railway utilise un système de fichiers éphémère. Pour les uploads, utilise :
- Soit un service cloud (AWS S3, Cloudinary)
- Soit stocke dans la base de données (Base64)
- Soit utilise `/tmp` pour les fichiers temporaires

---

## 📚 Ressources

- **Railway Docs**: https://docs.railway.app
- **Deploy Spring Boot**: https://docs.railway.app/deploy/java
- **Vercel Docs**: https://vercel.com/docs

---

**Prêt pour le déploiement du frontend ?** 🚀
