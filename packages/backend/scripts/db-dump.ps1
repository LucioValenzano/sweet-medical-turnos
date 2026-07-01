# Exporta la base local a ./dump/sweetMedical
#
# Requisitos:
#   - MongoDB corriendo en local
#   - MongoDB Database Tools (mongodump) en PATH
#     https://www.mongodb.com/try/download/database-tools
#
# Usa MONGODB_URI y MONGODB_DB_NAME del entorno, o los valores de packages/backend/.env
#
# Uso desde la raiz del repo:
#   npm run db:dump --workspace=backend

$ErrorActionPreference = "Stop"

function Build-DumpUri {
  param(
    [string]$MongoUri,
    [string]$DbName
  )

  $uri = $MongoUri.Trim().TrimEnd("/")
  $hasCredentials = $uri -match "mongodb(\+srv)?://[^/@]+@[^/]+"

  if ($uri -match "/$([regex]::Escape($DbName))(\?|$)") {
    $dumpUri = $uri
  } else {
    $dumpUri = "$uri/$DbName"
  }

  if ($hasCredentials -and $dumpUri -notmatch "authSource=") {
    if ($dumpUri -match "\?") {
      $dumpUri = "$dumpUri&authSource=admin"
    } else {
      $dumpUri = "$dumpUri?authSource=admin"
    }
  }

  return $dumpUri
}

$root = Resolve-Path (Join-Path $PSScriptRoot "../../..")
$backendEnv = Join-Path $root "packages/backend/.env"
$dumpDir = Join-Path $root "dump"

if (Test-Path $backendEnv) {
  Get-Content $backendEnv | ForEach-Object {
    if ($_ -match '^\s*([^#=]+)=(.*)$') {
      $name = $matches[1].Trim()
      $value = $matches[2].Trim()
      if (-not [string]::IsNullOrWhiteSpace($name) -and -not (Get-Item -Path "Env:$name" -ErrorAction SilentlyContinue)) {
        Set-Item -Path "Env:$name" -Value $value
      }
    }
  }
}

$dbName = if ($env:MONGODB_DB_NAME) { $env:MONGODB_DB_NAME } else { "sweetMedical" }
$mongoUri = $env:MONGODB_URI

if (-not $mongoUri) {
  $mongoUri = "mongodb://localhost:27017"
}

$dumpUri = Build-DumpUri -MongoUri $mongoUri -DbName $dbName
$dumpPath = Join-Path $dumpDir $dbName

$mongodump = Get-Command mongodump -ErrorAction SilentlyContinue
if (-not $mongodump) {
  throw "mongodump no esta en PATH. Instala MongoDB Database Tools."
}

Write-Host "Exportando '$dbName' desde $mongoUri ..."

New-Item -ItemType Directory -Force -Path $dumpDir | Out-Null

& mongodump --uri="$dumpUri" --out="$dumpDir"
if ($LASTEXITCODE -ne 0) {
  throw "mongodump fallo (codigo $LASTEXITCODE). Verifica que MongoDB este corriendo y que MONGODB_URI sea correcta."
}

if (-not (Test-Path $dumpPath)) {
  throw "mongodump termino pero no se creo $dumpPath."
}

$fileCount = (Get-ChildItem -Path $dumpPath -File -ErrorAction SilentlyContinue).Count
if ($fileCount -eq 0) {
  throw "mongodump termino pero $dumpPath esta vacio."
}

Write-Host "Dump listo en: $dumpPath ($fileCount archivos)"
Write-Host "Siguiente paso: npm run db:restore:atlas --workspace=backend"
