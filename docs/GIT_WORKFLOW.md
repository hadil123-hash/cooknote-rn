# Workflow Git (critère « Historique Git » du barème)

Nom du dépôt conseillé : **`cooknote-rn`** (à partager avec l'enseignant dès le jour 1).

## Chaque membre configure SON compte
```bash
git config user.name  "Prénom NOM"
git config user.email "son-adresse@du-compte-git.com"
```
Sans ça, un membre peut apparaître « sans commit » (pénalité).

## Une branche par fonctionnalité, fusionnée dans `main`
```
feature/setup-architecture      feature/auth              feature/navigation
feature/catalog-repository      feature/discover-search   feature/recipe-detail
feature/recipe-form             feature/shopping-list     feature/journal-camera-qr
feature/profile-theme           docs/readme
```
```bash
git checkout -b feature/auth
git add -p                       # commits ATOMIQUES : une modification cohérente par commit
git commit -m "feat(auth): hash PBKDF2 salé du mot de passe"
git checkout main && git merge --no-ff feature/auth     # ou une Pull Request
```
Conventional Commits : `feat:` `fix:` `refactor:` `style:` `docs:` `chore:` (+ `test:`).

## Interdits
`git push --force` sur `main`, squash global, dépôt recréé à la fin, commits « update » / « final »,
tout committer le dernier jour. Commitez chaque semaine, **tous les deux**.

## Contrôles finaux
```bash
git log --oneline --graph --all
git shortlog -sn
```
`.gitignore` est déjà configuré : pas de `node_modules/`, de builds ni de clés (`*.jks`, `.env`).
