# Conformité à l'énoncé et au cours

Légende : ✅ fait et vérifié automatiquement (tsc / Jest / bundle Metro) · 🟡 fait, **à valider sur appareil** · ⬜ à faire par vous.

## Tâches de l'énoncé
| Tâche | État | Où |
|---|---|---|
| A1 Projet CLI TypeScript lancé sur Android | 🟡 | `android/` généré ; `npm run android` |
| A2 `strict` + `noUncheckedIndexedAccess` + alias `@/` | ✅ | `tsconfig.json`, `babel.config.js`, `jest.config.js` |
| A3 Arborescence `src/…` | ✅ | voir README |
| A4 Libs : navigation, Zustand, MMKV, VisionCamera, image-picker, bootsplash, hash | ✅ | `package.json` |
| A5–A7, GIT1–4 Dépôt, `.gitignore`, comptes Git, README | ⬜ / ✅ | `.gitignore`, `README.md`, `docs/GIT_WORKFLOW.md` — **l'historique est à produire par vous deux** |
| B1–B2 Thème clair/sombre + `ThemeContext` persisté MMKV | ✅ | `src/theme/` |
| B3–B6 ≥4 atomes, ≥3 molécules, ≥2 organismes, `AppLayout` | ✅ | 5 atomes, 3 molécules, 5 organismes, 2 templates |
| C1 Types métier | ✅ | `src/types/index.ts` (unions dérivées de tableaux `as const`) |
| C2 ≥ 20 recettes, ≥ 5 catégories | ✅ | 22 recettes, 6 catégories |
| C3 `isRecipe` + validation du JSON | ✅ | `src/utils/guards.ts` (accepte l'exemple exact de l'énoncé) |
| C4–C5 Repository en Promises + `RecipeNotFoundError` | ✅ | `src/repositories/recipeRepository.ts` (testé) |
| C6 « Simuler des erreurs » (1 requête sur 3) | ✅ | repository + Profil (testé) |
| C7 `scaleQuantity`, `validators` | ✅ | `src/utils/` (testés) |
| D1–D8 Stores Zustand, persist MMKV, par utilisateur, réhydratation | ✅ | `src/store/`, `src/hooks/useAppHydrated.ts` |
| E1–E5 Navigation (stack + onglets + modale, params typés, public/privé) | ✅ | `src/navigation/` |
| F1–F11 Écrans | 🟡 | `src/screens/` — comportement à parcourir sur appareil |
| G1–G2 Icône + bootsplash | 🟡 | généré ; vérifier au lancement |
| G3–G7 VisionCamera, galerie, copie des photos, QR, permission | 🟡 | `src/screens/native/`, `src/services/media/` |
| H1 README · H2 APK · H3 historique Git · H4 contrôles · H5 soutenance | ⬜ / ✅ | H4 : `npm run test:core` |
| Bonus : suppression du compte et de ses données | ✅ | `src/store/accountActions.ts` |
| Bonus : tests unitaires (`scaleQuantity`, validateurs, store, repository) | ✅ | 28 tests |

## Cours (modules 01 → 11)
| Module | Où on le voit |
|---|---|
| 02 JS ES6+ | `reduce` (regroupement des courses, moyenne), `filter`, `sort`, spread, `Object.entries` |
| 03 Asynchrone | repository en Promises, `async/await`, `Promise.all` (`loadRecipes`), erreurs typées, bouton Réessayer |
| 04 TypeScript | unions, `Omit`/`Partial`, garde de type, aucun `any` |
| 06 Hooks | `useDebouncedValue` (cleanup), `useAppHydrated`, `useMemo`, `useEffect` avec annulation |
| 07 Composants | `FlatList` en grille, `SectionList`, `Modal`, `TextInput`, thème |
| 08 Architecture | Atomic Design, `AppLayout`, alias `@/`, couches |
| 09 Navigation | stacks + onglets, `RNScreensFragmentFactory` (Android), modale |
| 10 État | Zustand, `persist`, MMKV, Context (thème), `useShallow` |
| 11 Natif | icône, bootsplash, VisionCamera, galerie |

## Choix de design assumé
L'énoncé demande **4 onglets** + profil depuis le header ; la maquette dessine le profil comme 5ᵉ onglet.
On suit l'énoncé (avatar dans le header). Pour passer à 5 onglets : ajouter une entrée dans `MainTabs.tsx`.
