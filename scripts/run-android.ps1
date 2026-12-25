$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
  if (!(Test-Path (Join-Path $root 'node_modules'))) { npm install }
  if ($LASTEXITCODE -ne 0) { throw 'npm install a échoué.' }
  Write-Host 'Démarrage de Metro dans cette fenêtre...' -ForegroundColor Cyan
  Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root'; npm start"
  Write-Host 'Compilation et lancement Android...' -ForegroundColor Cyan
  npm run android
  if ($LASTEXITCODE -ne 0) { throw 'Le lancement Android a échoué. Consulte les erreurs Gradle ci-dessus.' }
}
finally { Pop-Location }
