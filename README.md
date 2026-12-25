# 🍳 CookNote — recettes, liste de courses et carnet de cuisine

Projet **React Native CLI** (module *Cross Platform React Native*) — application mobile **100 % locale** :
aucun serveur, aucun appel réseau. Le catalogue est un fichier JSON intégré ; comptes, favoris, recettes
personnelles, liste de courses et carnet sont stockés sur le téléphone avec **MMKV**.

> **Binôme :** _Prénom NOM_ · _Prénom NOM_  — **Dépôt :** `cooknote-rn`

## Choix techniques

| Sujet | Choix | Pourquoi |
|---|---|---|
| Type de projet | **React Native CLI 0.89** (pas Expo) | Imposé / bonifié au barème ; modules natifs (VisionCamera, MMKV) sans development build |
| Navigation | **React Navigation 7** (stack + onglets imbriqués + modale) | Paramètres typés via `ParamList`, flux public/privé selon la session |
| État | **Zustand** (5 stores persistés + `persist` + MMKV) | Sélecteurs fins, `useShallow`, actions async |
| Langage | **TypeScript strict** + `noUncheckedIndexedAccess`, alias `@/` | Aucun `any` |
| Natif | VisionCamera v5 (photo + QR), `react-native-image-picker`, `react-native-bootsplash`, `react-native-quick-crypto`, `@dr.pogodin/react-native-fs` | Cours 11 |

## Installation et lancement (Android)

Prérequis : Node ≥ 22.11, JDK 17 ou 21, Android Studio (SDK + émulateur) — voir `docs/INSTALLATION.md`.

```bash
npm install
npm start                 # terminal 1 : Metro
npm run android           # terminal 2 : compile et lance sur l'émulateur / le téléphone
```

Vérifications : `npm run lint:types` (tsc strict) · `npm test` (Jest) · `npm run test:core` (contrôle du catalogue).

**APK de rendu** (release, signé avec la clé debug fournie par le template — suffisant pour la démo) :

```bash
cd android && ./gradlew assembleRelease     # Windows : gradlew.bat assembleRelease
# → android/app/build/outputs/apk/release/app-release.apk
```

iOS (si macOS) : `cd ios && bundle install && bundle exec pod install && cd .. && npm run ios`.

## Architecture

```
src/
├── components/   atoms/ (AppText, AppButton, AppInput, Icon, Pill)
│                 molecules/ (SearchBar, RecipeCard, RatingStars)
│                 organisms/ (AppHeader, ScreenHeader, CategoryGrid, CategoryTiles, ProfileButton)
│                 templates/ (AppLayout, BootstrapGate)
├── screens/      auth · discover · recipes · shopping · journal · profile · native (caméra, QR)
├── navigation/   RootNavigator, AuthStack, MainTabs, 3 stacks, types.ts (ParamList)
├── repositories/ recipeRepository.ts   ← SEUL accès au JSON, Promises + latence 300–800 ms
├── store/        storage.ts (adaptateur MMKV) · useAuthStore · useRecipesStore · useFavoritesStore
│                 useShoppingStore · useJournalStore · useMediaStore · accountActions
├── services/media/ photoStorage.ts (copie des photos dans les documents de l'app)
├── hooks/        useDebouncedValue · useAppHydrated
├── theme/        palette.ts · ThemeContext.tsx (Context API + MMKV)
├── types/        Recipe, Ingredient, Category, Difficulty, User, ShoppingItem, JournalEntry…
└── utils/        scaleQuantity · validators · guards (isRecipe) · hashPassword · format · images
```

Règle des couches : **écran → store → repository / persist(MMKV)**. Les écrans n'importent jamais le JSON ni MMKV.

## Fonctionnalités

- **Public** : splash natif pendant la réhydratation · inscription (validation champ par champ, e-mail unique,
  mot de passe **salé + haché PBKDF2**, case « conditions ») · connexion (message générique, œil afficher/masquer).
- **Découvrir** : recette du jour + « Autre recette » · tuiles de catégories · écran **Catégories** (grille 2 colonnes)
  · recherche avec **debounce 400 ms** (titre + ingrédients) · filtres difficulté / durée · états chargement / vide / erreur + **Réessayer**.
- **Détail** : image, infos, **nombre de personnes 1–8 (quantités recalculées)**, favori, partage, « Ajouter à ma liste ».
- **Mes recettes** : segments Favoris / Mes créations · formulaire (listes dynamiques, photo caméra ou galerie,
  validation) · suppression avec confirmation (`Alert`).
- **Courses** : `SectionList` par recette, cocher, **Tout cocher**, supprimer les cochés, tout vider, compteur dérivé « x / y ».
- **Carnet** : entrée = recette (liste ou **scan QR** `cooknote://recipe/r-001`) + photo + date + note 1–5 + commentaire ;
  identifiant inconnu → message clair (`RecipeNotFoundError`) ; refus caméra → message + lien vers les réglages.
- **Profil** (avatar du header) : stats, thème clair/sombre (Context + MMKV), « Simuler des erreurs »
  (1 requête sur 3 échoue), déconnexion, **bonus : suppression du compte et de ses données**.

## Données séparées par utilisateur

Chaque store stocke `xxxByUser: Record<userId, …>` : deux comptes sur le même téléphone ne partagent rien.
Les photos sont **copiées dans le dossier de documents** de l'app ; au rendu, `resolvePhotoUri` reconstruit le
chemin à partir du nom du fichier (robuste aux changements de chemin iOS).

## Git (à respecter, noté)

Voir `docs/GIT_WORKFLOW.md` : une branche par fonctionnalité, Conventional Commits, jamais de `push --force` sur `main`.

## Répartition des tâches

Voir `docs/REPARTITION_BINOME.md` — à adapter à votre contribution réelle.

## Captures d'écran

_À ajouter avant le rendu (dossier `docs/screenshots/`)_ : Bienvenue · Inscription · Découvrir · Détail · Courses · Mes recettes · Carnet · Profil.
