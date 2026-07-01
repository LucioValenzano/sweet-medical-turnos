# Restaura ./dump/sweetMedical en MongoDB Atlas.
#
# Requisitos:
#   - Haber corrido db-dump.ps1 antes, o tener la carpeta dump/
#   - MongoDB Database Tools instalado (mongorestore)
#     https://www.mongodb.com/try/download/database-tools
#
# Uso:
#   $env:ATLAS_URI = "mongodb+srv://usuario:password@cluster.xxxxx.mongodb.net"
#   npm run db:restore:atlas --workspace=backend

$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "../../..")
$dbName = if ($env:MONGODB_DB_NAME) { $env:MONGODB_DB_NAME } else { "sweetMedical" }
$dumpPath = Join-Path $root "dump/$dbName"
$atlasUri = $env:ATLAS_URI

if (-not $atlasUri) {
  throw "Define ATLAS_URI con el connection string de Atlas (mongodb+srv://...)."
}

if (-not (Test-Path $dumpPath)) {
  throw "No existe $dumpPath. Ejecuta primero db-dump.ps1 o copia un dump ahi."
}

$mongorestore = Get-Command mongorestore -ErrorAction SilentlyContinue
if (-not $mongorestore) {
  throw "mongorestore no esta en PATH. Instala MongoDB Database Tools."
}

& mongorestore `
  --uri="$atlasUri" `
  --db=$dbName `
  --drop `
  $dumpPath

if ($LASTEXITCODE -ne 0) {
  throw "mongorestore fallo (codigo $LASTEXITCODE). Verifica ATLAS_URI y que el dump exista."
}

Write-Host "Restore completado en Atlas (db: $dbName)."
