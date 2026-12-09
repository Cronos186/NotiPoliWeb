# start-jenkins.ps1
# Script para iniciar Jenkins moderno (LTS con Java 21) + Docker CLI + Compose v2 + Node 22 + jq + bc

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

# Esperar a que el contenedor este corriendo (no solo iniciado)
Write-Host "Esperando a que el contenedor este listo..." -ForegroundColor Gray
$attempts = 0
while ($attempts -lt 30) {
    Start-Sleep -Seconds 2
    $attempts++
    $running = docker inspect -f '{{.State.Running}}' jenkins-notipoli 2>$null
    if ($running -eq "true") {
        # Esperar a que apt este disponible (Jenkins tarda en arrancar el entrypoint)
        $aptReady = docker exec jenkins-notipoli sh -c "command -v apt-get >/dev/null 2>&1 && echo ok" 2>$null
        if ($aptReady -eq "ok") { break }
    }
}
if ($attempts -ge 30) {
    Write-Host "[ERROR] El contenedor no estuvo listo a tiempo." -ForegroundColor Red
    docker logs jenkins-notipoli --tail 30
    exit 1
}

# 4. Configurar herramientas dentro del contenedor (here-string LF + bash -s)
Write-Host "Configurando Docker CLI, Compose v2, Node 22, jq, bc y permisos..." -ForegroundColor Gray

$script = @'
set -e

# Dependencias base
apt-get update
apt-get install -y --no-install-recommends ca-certificates curl gnupg lsb-release jq bc bash git

# Cliente Docker + Compose v2 (NO el daemon: se usa el socket del host)
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc

CODENAME=$(. /etc/os-release && echo "$VERSION_CODENAME")
ARCH=$(dpkg --print-architecture)
echo "deb [arch=${ARCH} signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian ${CODENAME} stable" > /etc/apt/sources.list.d/docker.list

apt-get update
apt-get install -y --no-install-recommends docker-ce-cli docker-compose-plugin

# Node 22
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs

chmod 666 /var/run/docker.sock
'@

# Forzar LF (quitar CR) y ejecutar con bash (no sh)
$script = $script -replace "`r`n", "`n"
$script | docker exec -i -u root jenkins-notipoli bash -s

# 5. Pre-descargar curlimages/curl (para el smoke test con contenedor efimero)
Write-Host "Pre-descargando curlimages/curl..." -ForegroundColor Gray
docker exec jenkins-notipoli docker pull curlimages/curl:latest | Out-Null

Write-Host "[OK] Jenkins configurado y listo." -ForegroundColor Green

# 6. Esperar a que Jenkins genere la contrasena inicial
Write-Host "Esperando a que Jenkins genere la contrasena inicial..." -ForegroundColor Gray
$attempts = 0
$maxAttempts = 30
$passwordFound = $false
$password = ""

while ($attempts -lt $maxAttempts) {
    Start-Sleep -Seconds 3
    $attempts++

    $password = docker exec jenkins-notipoli sh -c "cat /var/jenkins_home/secrets/initialAdminPassword 2>/dev/null"
    Write-Host "." -NoNewline -ForegroundColor Gray
}

# 7. Resultado
Write-Host "`n`n=================================================" -ForegroundColor Cyan
if ($passwordFound) {
    Write-Host "CONTRASENA ENCONTRADA:" -ForegroundColor Green
    Write-Host "$password" -ForegroundColor White
} else {
    Write-Host "[ADVERTENCIA] No se pudo leer el archivo de contrasena automaticamente." -ForegroundColor Yellow
    Write-Host "Ejecuta manualmente: docker exec jenkins-notipoli cat /var/jenkins_home/secrets/initialAdminPassword" -ForegroundColor Gray
}
Write-Host "=================================================" -ForegroundColor Cyan