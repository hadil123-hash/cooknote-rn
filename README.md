# CookNote — Application mobile de recettes et carnet de cuisine

CookNote est une application mobile de cuisine développée avec **React Native CLI** et **TypeScript**. Elle permet de découvrir des recettes, de gérer ses recettes personnelles, de préparer une liste de courses et de conserver un carnet des plats réalisés.

> **Réalisation :** projet développé individuellement par **Hadil Abdelkafi**.

---

## 1. Présentation du projet

CookNote s'adresse notamment aux étudiants qui souhaitent cuisiner avec un budget limité. L'application propose un catalogue de recettes intégré et permet à l'utilisateur de gérer ses propres contenus depuis son téléphone.

L'application est conçue pour fonctionner **localement, sans backend et sans appel à une API distante**. Le catalogue est fourni dans les ressources de l'application. Les comptes, la session et les données personnelles sont conservés sur l'appareil.

### Fonctionnalités

- **Authentification locale** : inscription, connexion, validation des champs et conservation de la session.
- **Découvrir** : recette du jour, catégories, recherche et filtres.
- **Détail d'une recette** : photo, ingrédients, étapes et adaptation des quantités selon le nombre de personnes.
- **Mes recettes** : consultation des favoris et création/gestion de recettes personnelles.
- **Liste de courses** : ajout d'ingrédients depuis une recette, regroupement par recette et suivi des articles achetés.
- **Carnet de cuisine** : enregistrement des plats réalisés avec photo, date, note et commentaire.
- **Fonctions natives** : écrans dédiés à la caméra et au scan QR, sélection d'image, icône personnalisée et écran de démarrage.
- **Profil** : statistiques, thème clair/sombre, simulation d'erreurs et déconnexion.

Le catalogue local contient **22 recettes réparties dans 6 catégories**.

---

## 2. Technologies et choix techniques

| Élément | Choix |
|---|---|
| Type de projet | React Native CLI |
| Langage | TypeScript avec mode strict |
| Navigation | React Navigation |
| Gestion d'état | Zustand |
| Persistance locale | MMKV avec le middleware `persist` de Zustand |
| Architecture UI | Atomic Design |
| Caméra et QR | VisionCamera |
| Catalogue | JSON intégré à l'application |
| Tests | Jest et tests de logique métier |

### Choix de React Native CLI

Le projet utilise React Native CLI plutôt qu'Expo. Ce choix correspond à l'option bonifiée du cahier des charges et permet de disposer des projets natifs Android et iOS pour configurer les fonctionnalités natives.

### Choix de React Navigation

React Navigation organise les parcours à l'aide de piles d'écrans imbriquées et d'onglets. Le parcours public (bienvenue, inscription et connexion) est séparé de l'espace privé, accessible après authentification.

---

## 3. Navigation de l'application

L'application comporte un parcours public et un espace privé.

### Parcours public

- Écran de bienvenue.
- Inscription.
- Connexion.

### Espace privé — quatre onglets

1. **Découvrir** : recette du jour, catégories, recherche, filtres et détail d'une recette.
2. **Mes recettes** : favoris et recettes créées par l'utilisateur.
3. **Courses** : liste des ingrédients à acheter.
4. **Carnet** : historique des plats réalisés et création d'une entrée.

Le **profil** est accessible depuis l'en-tête et ne constitue pas un cinquième onglet. Le **scan QR** est présenté dans un écran dédié ouvert sous forme de modale.

---

## 4. Architecture du projet

Le code est organisé par responsabilités afin de séparer l'interface, la navigation, l'accès aux données et la gestion de l'état.

```text
CookNote/
├── android/                       # Projet natif Android
├── ios/                           # Projet natif iOS
├── assets/
│   ├── brand/                     # Identité visuelle et mascotte
│   ├── data/recipes.json          # Catalogue local
│   ├── icons/                     # Icônes de l'application
│   └── images/                    # Images des recettes et catégories
├── docs/                          # Documentation du projet
├── scripts/                       # Scripts utilitaires et de vérification
└── src/
    ├── components/
    │   ├── atoms/                  # Composants élémentaires
    │   ├── molecules/              # Assemblages de composants
    │   ├── organisms/              # Sections d'interface
    │   └── templates/              # Structures de pages, dont AppLayout
    ├── hooks/                      # Hooks personnalisés
    ├── navigation/                 # Stacks, onglets et paramètres typés
    ├── repositories/               # Accès au catalogue local
    ├── screens/                    # Écrans de l'application
    ├── services/                   # Services locaux, notamment les photos
    ├── store/                      # Stores Zustand et persistance MMKV
    ├── theme/                      # Thème et palette
    ├── types/                      # Types métier TypeScript
    └── utils/                      # Validation et fonctions utilitaires
```

### Gestion des données

Le catalogue est chargé depuis `assets/data/recipes.json`. Le fichier `src/repositories/recipeRepository.ts` centralise l'accès aux recettes et expose les opérations de consultation, de recherche et de filtrage.

Les écrans passent par les stores et les couches prévues à cet effet : ils n'accèdent pas directement au fichier JSON ni à MMKV. Zustand gère l'état de l'application et MMKV assure la persistance locale. Les données personnelles sont séparées par utilisateur.

---

## 5. Prérequis

Pour installer et lancer le projet sur Android, prévoir :

- Node.js (version LTS recommandée) et npm ;
- JDK compatible avec la configuration Android du projet ;
- Android Studio avec le SDK Android et les outils de compilation ;
- un émulateur Android ou un téléphone Android avec le débogage USB activé ;
- Git.

Sous Windows, vérifier que `ANDROID_HOME` ou `ANDROID_SDK_ROOT` pointe vers le dossier du SDK Android et que `platform-tools` est présent dans le `PATH`.

---

## 6. Installation

### 6.1 Cloner le dépôt

```bash
git clone --branch develop https://github.com/hadil123-hash/cooknote-rn.git
cd cooknote-rn
```

### 6.2 Installer les dépendances

```bash
npm install
```

### 6.3 Préparer Android

Connecter un appareil Android avec le débogage USB activé ou démarrer un émulateur. Vérifier que l'appareil est détecté :

```bash
adb devices
```

Le fichier `android/local.properties` est propre à chaque machine et ne doit pas être versionné.

---

## 7. Lancement de l'application

Ouvrir un premier terminal à la racine du projet et démarrer Metro :

```bash
npm start
```

Garder ce terminal ouvert. Dans un deuxième terminal, à la racine du projet, lancer l'application Android :

```bash
npm run android
```

Pour lancer l'application iOS, utiliser un environnement macOS configuré avec Xcode :

```bash
npm run ios
```

> Le lancement iOS nécessite macOS et Xcode. Le lancement Android est possible sous Windows, macOS ou Linux avec l'environnement Android configuré.

---

## 8. Vérifications et tests

Les commandes suivantes permettent de vérifier les types TypeScript et d'exécuter les tests du projet :

```bash
npm run lint:types
npm test -- --runInBand
npm run test:core
```

- `lint:types` lance la vérification TypeScript sans générer de fichiers de sortie.
- `test` exécute les tests automatisés avec Jest.
- `test:core` lance les vérifications de logique métier prévues dans le projet.

---

## 9. Captures d'écran

Ajouter dans `docs/screenshots/` des captures prises depuis l'application en fonctionnement. Les captures doivent montrer les écrans réels de l'application et non uniquement la maquette de conception.

| Écran | Fichier à ajouter |
|---|---|
| Bienvenue / authentification | `docs/screenshots/auth.png` |
| Découvrir et catégories | `docs/screenshots/discover.png` |
| Détail d'une recette | `docs/screenshots/recipe-detail.png` |
| Mes recettes | `docs/screenshots/my-recipes.png` |
| Liste de courses | `docs/screenshots/shopping.png` |
| Carnet de cuisine | `docs/screenshots/journal.png` |
| Profil | `docs/screenshots/profile.png` |

Après avoir ajouté les images, insérer par exemple les lignes suivantes dans cette section :

```markdown
![Écran Découvrir](docs/screenshots/discover.png)
![Détail d'une recette](docs/screenshots/recipe-detail.png)
![Liste de courses](docs/screenshots/shopping.png)
```

---

## 10. Réalisation individuelle

**Projet réalisé individuellement par : Hadil Abdelkafi.**

Les activités suivantes ont été prises en charge individuellement :

- conception de l'interface et mise en place de l'identité visuelle ;
- création de l'architecture React Native et des composants Atomic Design ;
- développement des écrans et de la navigation ;
- définition des types TypeScript et de l'accès au catalogue local ;
- gestion de l'état avec Zustand et persistance avec MMKV ;
- intégration des fonctionnalités de recettes, de courses et de carnet ;
- vérification du code, tests et rédaction de la documentation.

> Le cahier des charges initial prévoit un travail en binôme. Cette version du dépôt documente une réalisation individuelle. Les modalités de remise individuelle doivent être confirmées avec l'enseignant.

---

## 11. Fonctionnement local et données

CookNote est conçue pour fonctionner sans serveur. Le catalogue est intégré à l'application et les données de compte et d'utilisation sont conservées localement avec MMKV.

Les mots de passe ne doivent pas être stockés en clair : le projet prévoit leur hachage côté application. Cette authentification locale répond au scénario pédagogique hors ligne, mais ne remplace pas un système d'authentification serveur adapté à une application de production.

Le dépôt ne doit pas contenir de secrets, de clés de signature privées, de fichiers `.env`, du dossier `node_modules` ni de répertoires de compilation.

---

## 12. Dépôt et livrables

- **Dépôt GitHub :** [cooknote-rn — branche develop](https://github.com/hadil123-hash/cooknote-rn/tree/develop)
- **APK Android :** à ajouter après génération, par exemple dans le dossier `release/`.
- **Vidéo de démonstration :** à ajouter si elle est utilisée à la place de l'APK.

---

## 13. Auteur

**Hadil Abdelkafi**  
GitHub : [@hadil123-hash](https://github.com/hadil123-hash)
