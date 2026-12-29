# Installation — notes pratiques

Les dossiers natifs `android/` et `ios/` sont **déjà générés et configurés** dans ce dépôt
(React Native CLI 0.89.1). Plus de script d'installation à lancer.

## Prérequis
- Node ≥ 22.11 · JDK 17 ou 21 · Android Studio (SDK Android + un émulateur, ou un téléphone en débogage USB)
- Variable `ANDROID_HOME` définie. Aucun fichier `local.properties` n'est versionné : Android Studio le crée à la première ouverture de `android/`.

## Premier lancement
```powershell
npm install
npm start          # fenêtre 1 : Metro
npm run android    # fenêtre 2 : compile (Gradle) et installe l'app
```
Le premier build Gradle télécharge beaucoup de dépendances (5–15 min). **Il faut recompiler l'app native** après
tout ajout de module natif : le rechargement Metro ne suffit pas.

Raccourci Windows : `.\scripts\run-android.ps1` (installe, démarre Metro et lance l'app).

## Ce qui est déjà configuré côté natif
| Élément | Fichier |
|---|---|
| Permission caméra, **pas de permission INTERNET en release** (seulement en debug pour Metro) | `android/app/src/main/AndroidManifest.xml`, `android/app/src/debug/AndroidManifest.xml` |
| `RNScreensFragmentFactory` (React Navigation) + `RNBootSplash.init` | `android/app/src/main/java/com/cooknote/MainActivity.kt` |
| Thème de splash `BootTheme` + visuels | `android/app/src/main/res/` (généré par `npm run assets:bootsplash`) |
| Icône adaptative Android + AppIcon iOS | `android/app/src/main/res/mipmap-*`, `ios/CookNote/Images.xcassets/AppIcon.appiconset` |
| Descriptions caméra / photothèque iOS + splash iOS | `ios/CookNote/Info.plist`, `ios/CookNote/SceneDelegate.swift`, `BootSplash.storyboard` |

## Vérifications automatiques (déjà passées avant livraison)
```powershell
npm run lint:types      # tsc strict : 0 erreur
npm test                # Jest : 28 tests
npm run test:core       # catalogue : 22 recettes, 6 catégories, aucun any / fetch
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output out.bundle
```

## APK de rendu
```powershell
cd android
.\gradlew.bat assembleRelease
# → android\app\build\outputs\apk\release\app-release.apk
```
(Copiez l'APK dans un dossier `release/` si l'enseignant le demande ; `*.apk` est ignoré par Git ailleurs.)

## Dépannage
- *SDK location not found* → ouvrez `android/` dans Android Studio une fois, ou créez `android/local.properties` avec `sdk.dir=C:\\Users\\<vous>\\AppData\\Local\\Android\\Sdk`.
- *Caméra noire / scan QR muet* → vérifiez la permission dans les réglages de l'appareil ; l'émulateur doit avoir une caméra virtuelle.
- Metro bloqué → `npx react-native start --reset-cache`.
