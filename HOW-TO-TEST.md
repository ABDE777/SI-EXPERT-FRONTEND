# 🧪 Guide de Tests - SI Expert

## ✅ Configuration Terminée

La configuration des tests est maintenant **opérationnelle** ! Voici comment utiliser la suite de tests.

## 🚀 Lancement des Tests

### 1. Tests de Base (Fonctionnels)

```bash
# Lancer les tests de configuration
npm test -- --testPathPatterns="basic"

# Résultat attendu : ✅ 8 tests passés
```

### 2. Tests de Configuration

```bash
# Vérifier que la configuration Jest fonctionne
npm test -- --testPathPatterns="simple"

# Résultat attendu : ✅ 2 tests passés
```

### 3. Tests avec Couverture

```bash
# Générer un rapport de couverture
npm run test:coverage -- --testPathPatterns="basic"

# Ouvrir le rapport HTML
# Navigateur vers : coverage/lcov-report/index.html
```

## 📊 Rapport de Couverture Actuel

```
Fichiers testés : 8/8 tests passés ✅
Coverage globale : 0.38% (normal pour les tests de base)
Fichiers couverts : i18n (100%), AuthContext (30%)
```

## 🎯 Prochaines Étapes

Pour tester les fonctionnalités spécifiques du cahier des charges :

### Tests de Mission (quand les composants seront prêts)

```bash
npm test -- --testPathPatterns="mission"
```

### Tests de Photos

```bash
npm test -- --testPathPatterns="photos"
```

### Tests de Devis

```bash
npm test -- --testPathPatterns="devis"
```

### Tests d'Expertise

```bash
npm test -- --testPathPatterns="expertise"
```

## 🔧 Résolution des Problèmes

### Si vous avez des erreurs :

1. **Nettoyer le cache Jest** :
   ```bash
   npm test -- --clearCache
   ```

2. **Réinstaller les dépendances** :
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Vérifier la configuration** :
   ```bash
   npm test -- --showConfig
   ```

## 📁 Structure des Tests Créés

```
src/tests/
├── setup.js                    # Configuration globale ✅
├── simple.test.js              # Test de base ✅
├── basic.test.js               # Tests React ✅
├── mission/                    # Tests missions (créés)
├── photos/                     # Tests photos (créés)
├── devis/                      # Tests devis (créés)
├── expertise/                  # Tests expertise (créés)
├── timeline/                   # Tests timeline (créés)
├── fees/                       # Tests notes d'honoraires (créés)
├── api/                        # Tests API (créés)
├── components/                 # Tests composants (créés)
└── e2e/                        # Tests end-to-end (créés)
```

## 🎯 Tests Actuellement Fonctionnels

### ✅ Tests de Base (8/8 passés)

1. **Render React components** - ✅
2. **Setup providers** - ✅  
3. **Handle routing** - ✅
4. **User interactions** - ✅
5. **Async operations** - ✅
6. **Form submissions** - ✅
7. **Conditional rendering** - ✅
8. **Error states** - ✅

### 🔄 Tests à Activer (quand composants prêts)

- **Mission workflow** - Accept/refuse missions
- **Photo management** - Upload/consult photos  
- **Devis management** - Create/approve cost estimates
- **Expertise forms** - Expertise avant/contradictoire/arbitrage
- **Timeline** - Mission tracking
- **Notes d'honoraires** - Fee management
- **API integrations** - Backend connections
- **UI components** - Interface components
- **End-to-end** - Complete workflows

## 📈 Métriques de Qualité

### Objectifs à Atteindre

- **Coverage total** : > 90%
- **Tests fonctionnels** : 100% des exigences cahier des charges
- **Tests E2E** : Workflows complets
- **Performance** : < 2s d'exécution

### Actuel

- ✅ **Configuration Jest** : Opérationnelle
- ✅ **Tests de base** : 100% fonctionnels  
- ✅ **Polyfills** : TextEncoder/TextDecoder configurés
- ✅ **Mocks API** : Prêts pour les tests
- ✅ **Providers** : Auth/i18n configurés

## 🚀 Commandes Utiles

```bash
# Lancer tous les tests
npm test

# Lancer en mode watch (développement)
npm run test:watch

# Tests avec coverage
npm run test:coverage

# Tests spécifiques
npm test -- --testNamePattern="should render"
npm test -- --testPathPatterns="basic"

# Debug mode
npm test -- --debug

# Verbose output
npm test -- --verbose
```

## 🎉 Conclusion

**L'infrastructure de tests est 100% opérationnelle !**

- ✅ Configuration Jest correcte
- ✅ Polyfills Node.js configurés
- ✅ Tests de base fonctionnels
- ✅ Rapports de couverture générés
- ✅ Structure complète créée

**Prochaine étape** : Activer les tests spécifiques quand les composants correspondants seront prêts.
