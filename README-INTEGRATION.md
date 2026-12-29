# CookNote — patch de modifications (branche develop)

Ce dossier est un **patch**, pas le projet React Native complet.

## Contenu

- 35 photos de recettes : 14 remplacent les photos répétées de recettes existantes, 10 illustrent des recettes healthy/petit-déjeuner et 11 illustrent des recettes tunisiennes.
- Nouvelle mascotte (PNG transparent) utilisée par les écrans qui importent déjà `assets/brand/illustrations/chef-mascot.png`.
- Bannière de connexion issue de l'image CookNote fournie.
- Icônes de lancement Android et iOS basées uniquement sur la mascotte.
- 21 nouvelles recettes avec quantités, portions et étapes, plus un script qui met à jour les images de 14 recettes déjà présentes.
- Catégories Healthy, Petit-déjeuner et Cuisine tunisienne.
- Écran de connexion mis en page autour de la bannière CookNote.
- Références de recherche dans `docs/RECETTES_SOURCES.md`.

## Intégration dans le dépôt local

1. Fais une copie de sauvegarde du dossier `cooknote-rn`.
2. Extrais le contenu de ce ZIP directement à la racine de `C:\Users\ASUS\Desktop\cooknote-rn`, en conservant les sous-dossiers et en acceptant le remplacement des fichiers indiqués.
3. Ouvre CMD à la racine du projet et exécute :

```cmd
node scripts/merge-cooknote-recipes.mjs
npm run lint:types
npm run test:core
npm test -- --runInBand
```

Le script ajoute les recettes `r-023` à `r-043`, met à jour les chemins d'images des recettes existantes et vérifie la présence des photos. Il ne remplace pas l'intégralité du catalogue initial.

## Vérification attendue

- Catalogue : 43 recettes au total (22 existantes + 21 nouvelles).
- Photos de recettes : 43 références distinctes ; aucune des 14 recettes corrigées ne réutilise une ancienne photo générique.
- Catégories ajoutées : `healthy`, `petit-dejeuner`, `tunisien`.
- L'icône de l'application montre la mascotte, sans le logo écrit ni slogan.

## Construction Android

Après validation TypeScript et tests, démarre Metro dans une fenêtre CMD, puis dans une deuxième fenêtre :

```cmd
adb reverse tcp:8081 tcp:8081
npm run android -- --active-arch-only
```

Pour voir la nouvelle icône, Android peut conserver l'ancienne en cache : désinstalle l'ancienne application du téléphone, puis réinstalle la nouvelle version.

## Remarques

- Les recettes tunisiennes ont plusieurs variantes régionales. Les sources et les choix retenus sont documentés dans `docs/RECETTES_SOURCES.md`.
- La charmoula sfaxienne est décrite comme une sauce d'oignons et de raisins secs servie avec le poisson, et non comme une simple marinade.
- Le coût estimé n'est pas renseigné pour les nouvelles recettes : les prix changent selon le marché et la saison.
- Je n'ai pas exécuté la compilation Android ni le test TypeScript sur ton ordinateur. Les fichiers sont préparés à intégrer et doivent être vérifiés localement après copie.
