# setup-windows.ps1
# Script de instalación automática para Windows

Write-Host "🚀 Instalando Financial Dashboard..." -ForegroundColor Cyan

# Verificar Node.js
Write-Host "`n📦 Verificando Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Node.js instalado: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "❌ Node.js no encontrado. Por favor instala Node.js desde https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Crear estructura de carpetas si no existe
Write-Host "`n📁 Creando estructura de carpetas..." -ForegroundColor Yellow

if (-not (Test-Path "backend/src")) {
    New-Item -ItemType Directory -Path "backend/src" -Force | Out-Null
    Write-Host "✅ Carpeta backend/src creada" -ForegroundColor Green
}

if (-not (Test-Path "frontend/src")) {
    New-Item -ItemType Directory -Path "frontend/src" -Force | Out-Null
    Write-Host "✅ Carpeta frontend/src creada" -ForegroundColor Green
}

if (-not (Test-Path "docs")) {
    New-Item -ItemType Directory -Path "docs" -Force | Out-Null
    Write-Host "✅ Carpeta docs creada" -ForegroundColor Green
}

# Verificar que los archivos estén en su lugar
Write-Host "`n🔍 Verificando archivos..." -ForegroundColor Yellow

$requiredFiles = @(
    "backend/src/server.ts",
    "backend/package.json",
    "frontend/src/App.jsx",
    "frontend/package.json"
)

$missingFiles = @()
foreach ($file in $requiredFiles) {
    if (-not (Test-Path $file)) {
        $missingFiles += $file
        Write-Host "❌ Falta: $file" -ForegroundColor Red
    } else {
        Write-Host "✅ Encontrado: $file" -ForegroundColor Green
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Host "`n⚠️  Archivos faltantes. Por favor verifica la estructura." -ForegroundColor Yellow
    Write-Host "Archivos que faltan:" -ForegroundColor Red
    $missingFiles | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
    exit 1
}

# Instalar dependencias del backend
Write-Host "`n📦 Instalando dependencias del backend..." -ForegroundColor Yellow
Set-Location backend
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Dependencias del backend instaladas" -ForegroundColor Green
} else {
    Write-Host "❌ Error instalando dependencias del backend" -ForegroundColor Red
    exit 1
}

# Copiar .env.example a .env si no existe
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "✅ Archivo .env creado" -ForegroundColor Green
}

Set-Location ..

# Instalar dependencias del frontend
Write-Host "`n📦 Instalando dependencias del frontend..." -ForegroundColor Yellow
Set-Location frontend
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Dependencias del frontend instaladas" -ForegroundColor Green
} else {
    Write-Host "❌ Error instalando dependencias del frontend" -ForegroundColor Red
    exit 1
}

Set-Location ..

# Mostrar instrucciones finales
Write-Host "`n✨ ¡Instalación completada!" -ForegroundColor Green
Write-Host "`n📋 Próximos pasos:" -ForegroundColor Cyan
Write-Host "  1. Abre DOS terminales de PowerShell" -ForegroundColor White
Write-Host "`n  Terminal 1 (Backend):" -ForegroundColor Yellow
Write-Host "    cd backend" -ForegroundColor White
Write-Host "    npm run dev" -ForegroundColor White
Write-Host "`n  Terminal 2 (Frontend):" -ForegroundColor Yellow
Write-Host "    cd frontend" -ForegroundColor White
Write-Host "    npm run dev" -ForegroundColor White
Write-Host "`n  3. Abre tu navegador en: http://localhost:5173" -ForegroundColor Cyan
Write-Host "`n🎉 ¡Disfruta tu Financial Dashboard!" -ForegroundColor Green
