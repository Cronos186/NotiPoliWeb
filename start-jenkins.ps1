# start-jenkins.ps1
# Script para iniciar Jenkins moderno (LTS con Java 21) + Docker + Node.js + jq + bc

$ErrorActionPreference = "Stop"

Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "  Iniciando Servidor de Integracion Continua: Jenkins" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan

# 1. Verificar Docker
try {
    docker info > $null 2>&1
    Write-Host "[OK] Docker esta activo." -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Docker Desktop no esta corriendo." -ForegroundColor Red
    exit 1
}

# 2. Verificar/Limpiar contenedor existente
if ((docker ps -a --filter "name=jenkins-notipoli" -q)) {
    Write-Host "[INFO] Limpiando contenedor previo..." -ForegroundColor Yellow
    docker stop jenkins-notipoli | Out-Null
    docker rm jenkins-notipoli | Out-Null
}

# 3. Lanzar Jenkins moderno (jenkins/jenkins:lts-jdk21)
Write-Host "Iniciando contenedor Jenkins (jenkins/jenkins:lts-jdk21)..." -ForegroundColor Gray
docker run -d `
  --name jenkins-notipoli `
  -p 8080:8080 `
  -p 50000:50000 `
  -v jenkins_home:/var/jenkins_home `
  -v /var/run/docker.sock:/var/run/docker.sock `
  jenkins/jenkins:lts-jdk21

# Esperar un momento a que el contenedor inicie
Start-Sleep -Seconds 5

# Instalar docker-cli, Node.js, jq, bc y dar permisos al socket dentro del contenedor
Write-Host "Configurando Docker CLI, Node.js, jq, bc y permisos dentro de Jenkins..." -ForegroundColor Gray
docker exec -u root jenkins-notipoli sh -c "apt-get update && apt-get install -y curl jq bc && curl -fsSL https://get.docker.com | sh && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y nodejs && chmod 666 /var/run/docker.sock"

Write-Host "[OK] Jenkins configurado y listo." -ForegroundColor Green

# 4. Esperar de forma inteligente a que Jenkins genere la contrasena y este listo
Write-Host "Esperando a que Jenkins genere la contrasena inicial..." -ForegroundColor Gray
$attempts = 0
$maxAttempts = 20
$passwordFound = $false
$password = ""

while ($attempts -lt $maxAttempts) {
    Start-Sleep -Seconds 3
    $attempts++

    # Ejecutamos a traves de sh -c para evitar el error de RemoteException de PS
    $password = docker exec jenkins-notipoli sh -c "cat /var/jenkins_home/secrets/initialAdminPassword 2>/dev/null"

    if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($password)) {
        $passwordFound = $true
        break
    }
    Write-Host "." -NoNewline -ForegroundColor Gray
}

# 5. Resultado
Write-Host "`n`n=================================================" -ForegroundColor Cyan
if ($passwordFound) {
    Write-Host "CONTRASENA ENCONTRADA:" -ForegroundColor Green
    Write-Host "$password" -ForegroundColor White
} else {
    Write-Host "[ADVERTENCIA] No se pudo leer el archivo de contrasena automaticamente." -ForegroundColor Yellow
    Write-Host "Ejecuta manualmente: docker exec jenkins-notipoli cat /var/jenkins_home/secrets/initialAdminPassword" -ForegroundColor Gray
}
Write-Host "=================================================" -ForegroundColor Cyan
