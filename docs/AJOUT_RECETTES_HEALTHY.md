# Ajout des 15 nouvelles recettes CookNote

Ce mini-patch ajoute 15 recettes au catalogue actuel de 43 recettes : 3 smoothies, 3 repas healthy, 3 snacks healthy, 3 boissons naturelles et 3 desserts healthy.

## Catégories déjà utilisées

Le projet contient déjà les catégories `boisson`, `healthy` et `dessert` dans `src/types/index.ts`. Aucune modification de ce fichier ni création de catégorie n'est nécessaire. Les snacks sont classés dans `healthy`.

## Fichiers à ajouter

Copier ces 15 images dans `assets/images/recipes/` en conservant exactement ces noms :

- `smoothie-peche-framboise.jpg`
- `smoothie-pasteque-fraise.jpg`
- `smoothie-kiwi-concombre-menthe.jpg`
- `saumon-brocoli.jpg`
- `salade-lentilles-legumes-rotis.jpg`
- `bowl-tofu-brocoli.jpg`
- `energy-balls-dattes-amandes.jpg`
- `pois-chiches-grilles-paprika.jpg`
- `crudites-houmous.jpg`
- `the-glace-hibiscus.jpg`
- `eau-concombre-menthe.jpg`
- `jus-carotte-gingembre.jpg`
- `pommes-four-cannelle-noix.jpg`
- `mousse-chocolat-avocat.jpg`
- `bouchees-yaourt-fruits-rouges.jpg`

Les images elles-mêmes ne sont pas incluses dans ce patch. Le script refuse de modifier le catalogue tant que les 15 fichiers ne sont pas présents, afin d'éviter des références `require()` cassées.

## Installation

Extraire le ZIP à la racine de `cooknote-rn`, en fusionnant le dossier `scripts`.

Depuis CMD, à la racine du projet :

```cmd
node scripts\add-healthy-recipes.mjs
npm run lint:types
npm test -- --runInBand
```

Le script met à jour uniquement :

- `assets/data/recipes.json`
- `src/utils/images.ts`

Il est idempotent : le relancer ne duplique pas les recettes déjà ajoutées. Il utilise les identifiants `r-044` à `r-058`, car le catalogue actuel se termine à `r-043`.

## Contrôle Git

```cmd
git status
git diff -- assets/data/recipes.json src/utils/images.ts
git add assets/data/recipes.json src/utils/images.ts scripts\add-healthy-recipes.mjs scripts\cooknote-healthy-recipes.json docs\AJOUT_RECETTES_HEALTHY.md
git commit -m "feat: add healthy recipes and drinks"
git push origin develop
```
