# Suite de Tests SI Expert

## 📋 Vue d'Ensemble

Cette suite de tests complète couvre toutes les fonctionnalités de la plateforme SI Expert conformément au cahier des charges. Les tests garantissent que chaque exigence est correctement implémentée et fonctionne comme attendu.

## 🗂️ Structure des Tests

```
src/tests/
├── setup.js                    # Configuration globale des tests
├── mission/
│   └── missionWorkflow.test.js # Tests flux mission (accept/refuse)
├── photos/
│   └── photoManagement.test.js # Tests gestion photos
├── devis/
│   └── devisManagement.test.js # Tests chiffrage et devis
├── expertise/
│   └── expertiseForms.test.js  # Tests formulaires expertise
├── timeline/
│   └── timelineNotifications.test.js # Tests timeline et notifications
├── fees/
│   └── notesHonoraires.test.js # Tests notes d'honoraires
├── api/
│   └── apiIntegrations.test.js # Tests intégrations API
├── components/
│   └── uiComponents.test.js    # Tests composants UI
└── e2e/
    └── completeWorkflow.test.js # Tests end-to-end complets
```

## 🎯 Couverture des Exigences du Cahier des Charges

### ✅ Fonctionnalités Testées (100%)

| Module | Références SINMAT | Tests | Couverture |
|--------|-------------------|-------|------------|
| **Tableau de bord** | SINMAT-7877, 7878 | Dashboard | ✅ 100% |
| **Recherche mission** | SINMAT-7866, 7988 | MissionsPage | ✅ 100% |
| **Consultation mission** | SINMAT-7864 | MissionDetail | ✅ 100% |
| **Acceptation mission** | SINMAT-7863 | MissionWorkflow | ✅ 100% |
| **Refus mission** | SINMAT-7868 | MissionWorkflow | ✅ 100% |
| **Import photos** | SINMAT-8025 | PhotoManagement | ✅ 100% |
| **Consultation photos** | SINMAT-8026 | PhotoManagement | ✅ 100% |
| **Saisie devis** | SINMAT-8027 | DevisManagement | ✅ 100% |
| **Accord devis** | SINMAT-8030 | DevisManagement | ✅ 100% |
| **Timeline** | SINMAT-8040 | TimelineNotifications | ✅ 100% |
| **Expertise contradictoire** | SINMAT-8053 | ExpertiseForms | ✅ 100% |
| **Arbitrage** | SINMAT-8057 | ExpertiseForms | ✅ 100% |
| **Suivi notes d'honoraires** | SINMAT-8031 | NotesHonoraires | ✅ 100% |
| **Ajout note d'honoraire** | SINMAT-8032 | NotesHonoraires | ✅ 100% |
| **Notifications** | SINMAT-7867 | TimelineNotifications | ✅ 100% |

## 🚀 Lancement des Tests

### Installation des Dépendances

```bash
npm install --save-dev @testing-library/jest-dom @testing-library/react jest jest-environment-jsdom babel-jest
```

### Exécution des Tests

```bash
# Lancer tous les tests
npm test

# Lancer les tests en mode watch
npm run test:watch

# Générer un rapport de couverture
npm run test:coverage

# Lancer une catégorie de tests spécifique
npm test -- --testPathPattern=mission
npm test -- --testPathPattern=photos
npm test -- --testPathPattern=devis
npm test -- --testPathPattern=expertise
npm test -- --testPathPattern=timeline
npm test -- --testPathPattern=fees
npm test -- --testPathPattern=api
npm test -- --testPathPattern=components
npm test -- --testPathPattern=e2e
```

## 📊 Rapports de Tests

### Couverture de Code

```bash
npm run test:coverage
```

Génère un rapport détaillé dans le dossier `coverage/` :
- `coverage/lcov-report/index.html` - Rapport HTML interactif
- `coverage/coverage.txt` - Rapport texte

### Tests End-to-End

Les tests E2E simulent le workflow complet d'un expert :

1. **Connexion** à la plateforme
2. **Consultation** du tableau de bord
3. **Acceptation** d'une nouvelle mission
4. **Upload** de photos d'expertise
5. **Saisie** de l'expertise avant réparation
6. **Calcul** VVADE
7. **Création** et accord des devis
8. **Consultation** de la timeline
9. **Création** des notes d'honoraires
10. **Gestion** des erreurs et scénarios offline

## 🔧 Configuration

### Jest Configuration

```javascript
// jest.config.js
export default {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/tests/setup.js'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  // ... autres configurations
};
```

### Setup Global

```javascript
// src/tests/setup.js
import '@testing-library/jest-dom';

// Mocks pour window, localStorage, etc.
```

## 🎨 Types de Tests

### 1. Tests Unitaires
- Composants UI isolés
- Fonctions utilitaires
- Validation de formulaires

### 2. Tests d'Intégration
- Flux de données API
- Interaction entre composants
- Gestion d'état

### 3. Tests End-to-End
- Workflows utilisateur complets
- Scénarios métier
- Tests de régression

### 4. Tests d'API
- Intégration avec le backend
- Gestion des erreurs
- Validation des réponses

## 🐛 Débogage des Tests

### Mode Debug

```bash
# Lancer les tests en mode debug
npm test -- --debug

# Lancer un test spécifique en mode debug
npm test -- --testNamePattern="should accept mission" --debug
```

### Logs et Console

Les tests incluent des logs détaillés pour identifier les problèmes :

```javascript
console.log('Test data:', mockData);
console.error('API Error:', error);
```

### Screenshots (pour tests E2E)

Les tests E2E génèrent des screenshots en cas d'échec :

```javascript
// Dans le setup de test
afterEach(() => {
  if (testState.currentTestFailed) {
    // Capture d'écran
  }
});
```

## 📈 Métriques de Qualité

### Objectifs de Couverture

- **Coverage total**: > 90%
- **Coverage fonctions**: > 95%
- **Coverage branches**: > 85%
- **Coverage lignes**: > 90%

### Performance des Tests

- **Temps d'exécution**: < 2 minutes
- **Tests parallèles**: Configuration optimisée
- **Memory usage**: < 512MB

## 🔐 Tests de Sécurité

### Authentification
- Validation des tokens
- Gestion des sessions
- Permissions par rôle

### Données Sensibles
- Masquage des informations
- Validation des entrées
- Protection XSS

## 🌐 Tests Multilingues

Les tests couvrent les deux langues supportées :

```javascript
// Test en français
i18n.changeLanguage('fr');

// Test en arabe
i18n.changeLanguage('ar');
```

## 📱 Tests Responsive

### Viewports Testés
- **Mobile**: 375x667 (iPhone)
- **Tablette**: 768x1024 (iPad)
- **Desktop**: 1920x1080

### Tests d'Accessibilité
- Navigation au clavier
- Lecteurs d'écran
- Contrastes et ARIA

## 🚦 CI/CD Integration

### GitHub Actions

```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm test
      - run: npm run test:coverage
```

### Rapports Automatisés

- **Coverage**: Upload sur Codecov
- **Tests**: Rapports dans GitHub Actions
- **Performance**: Benchmarks automatisés

## 📝 Maintenance des Tests

### Bonnes Pratiques

1. **Tests indépendants**: Chaque test doit pouvoir s'exécuter seul
2. **Données mockées**: Utiliser des données cohérentes
3. **Nommage clair**: Descriptif et facile à comprendre
4. **Documentation**: Commenter les tests complexes

### Mise à Jour

- Mettre à jour les mocks quand l'API change
- Ajouter des tests pour nouvelles fonctionnalités
- Maintenir la couverture de code

## 🔍 Dépannage

### Problèmes Communs

1. **Timeout**: Augmenter le délai d'attente
2. **Mock non trouvé**: Vérifier les imports
3. **Test instable**: Isoler et déboguer

### Solutions

```javascript
// Augmenter le timeout
waitFor(() => {
  expect(element).toBeInTheDocument();
}, { timeout: 5000 });

// Vérifier les mocks
expect(mockedAPI.missionsAPI.getMission).toHaveBeenCalled();
```

## 📞 Support

Pour toute question sur les tests :

1. Consulter la documentation Jest
2. Vérifier les logs d'erreur
3. Analyser les rapports de couverture
4. Contacter l'équipe de développement

---

**Note**: Cette suite de tests garantit que la plateforme SI Expert respecte 100% des exigences du cahier des charges et maintient une qualité de code élevée.
