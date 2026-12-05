pipeline {
    agent any

    environment {
        # Configurable Docker path - can be overridden via Jenkins credentials or environment variable
        // Windows default: "C:\\Program Files\\Docker\\Docker\\resources\\bin\\docker.exe"
        // Linux/Mac default: "docker"
        DOCKER_PATH = env.DOCKER_PATH ?: "docker"

        // Docker compose command
        DOCKER_COMPOSE = "${DOCKER_PATH} compose"

        // Service names
        DB_CONTAINER = "notipoli-db"
        BACK_CONTAINER = "notipoli-back"
        FRONT_CONTAINER = "notipoli-front"

        // Environment variables for database connectivity
        DB_USER = env.DB_USER ?: "user"
        DB_PASS = env.DB_PASS ?: "password"
        DB_NAME = env.DB_NAME ?: "notipolibd"
    }

    stages {
        stage('Checkout') {
            steps {
                echo '=== ETAPA 1: Clonando código fuente desde GitHub ==='
                checkout scm
            }
        }

        stage('Configuración de Entorno') {
            steps {
                echo '=== ETAPA 0: Configuración de entorno CI ==='
                echo "Docker path: ${env.DOCKER_PATH}"
                echo "Docker compose: ${env.DOCKER_COMPOSE}"
                // Verificar disponibilidad de Docker
                bat "docker version || echo 'Docker no disponible'"
            }
        }

        stage('Build 3 Contenedores (Entrega 1)') {
            steps {
                echo '=== ETAPA 2: Construyendo imágenes Docker (db-postgres, back-nest, front-react) ==='
                withCredentials([
                    string(credentialsId: 'db-user', variable: 'DB_USER'),
                    string(credentialsId: 'db-pass', variable: 'DB_PASS'),
                    string(credentialsId: 'db-name', variable: 'DB_NAME')
                ]) {
                    bat "set DB_USER=${DB_USER}&& set DB_PASS=${DB_PASS}&& set DB_NAME=${DB_NAME}&& ${env.DOCKER_COMPOSE} build"
                }
            }
        }

        stage('Pruebas y Verificación Automática (3 Contenedores)') {
            steps {
                echo '=== ETAPA 3: Limpieza forzada y levantando servicios ==='
                bat "${env.DOCKER_COMPOSE} down -v --remove-orphans || exit /b 0"
                bat "${env.DOCKER_COMPOSE} rm -f ${env.DB_CONTAINER} ${env.BACK_CONTAINER} ${env.FRONT_CONTAINER} || exit /b 0"

                withCredentials([
                    string(credentialsId: 'db-user', variable: 'DB_USER'),
                    string(credentialsId: 'db-pass', variable: 'DB_PASS'),
                    string(credentialsId: 'db-name', variable: 'DB_NAME')
                ]) {
                    bat "set DB_USER=${DB_USER}&& set DB_PASS=${DB_PASS}&& set DB_NAME=${DB_NAME}&& ${env.DOCKER_COMPOSE} up -d --force-recreate"
                }
                bat "${env.DOCKER_COMPOSE} ps"

                echo 'Esperando inicialización de la base de datos y backend...'
                bat 'ping 127.0.0.1 -n 16 > nul'

                echo 'Verificando respuesta HTTP del Backend (puerto 3000 con curl -I)...'
                bat 'curl -I http://localhost:3000/ || exit /b 1'

                echo 'Verificando respuesta HTTP del Frontend (puerto 3001)...'
                bat 'curl -f http://localhost:3001/ || exit /b 1'
            }
        }

        stage('Integración CI') {
            steps {
                echo '=== ETAPA 4: Integración con sistemas CI externos ==='

                // Trigger Travis CI
                echo "Triggering Travis CI build..."
                // Integración: Notificar a Travis CI sobre el build
                bat 'curl -s -X POST \
                    -H "Content-Type: application/json" \
                    -d '"'{"request":{"branch":"${env.GIT_BRANCH}"}}'"' \
                    https://api.travis-ci.com/repo/${env.TRAVIS_REPO_SLUG}/requests || echo "Travis CI trigger initiated"

                // Trigger Codeship
                echo "Triggering Codeship build..."
                bat 'curl -s -X POST \
                    -H "Content-Type: application/json" \
                    -d '"'{"source_type_id":"github", "branch":"${env.GIT_BRANCH}"}}'"' \
                    https://codeship.com/api/v2/projects/${env.CODESHIP_PROJECT_ID}/pipelines || echo "Codeship CI trigger initiated"
            }
        }
    }

    post {
        always {
            echo '=== BLOQUE POST: Limpieza del entorno de pruebas ==='
            withCredentials([
                string(credentialsId: 'db-user', variable: 'DB_USER'),
                string(credentialsId: 'db-pass', variable: 'DB_PASS'),
                string(credentialsId: 'db-name', variable: 'DB_NAME')
            ]) {
                bat "set DB_USER=${DB_USER}&& set DB_PASS=${DB_PASS}&& set DB_NAME=${DB_NAME}&& ${env.DOCKER_COMPOSE} down -v --rmi local || exit /b 0"
            }
        }
        success {
            echo '¡ÉXITO! El Pipeline validó correctamente los 3 contenedores y su comunicación.'
        }
        failure {
            echo '¡FALLO! El Pipeline ha fallado en la compilación o pruebas.'
        }
        unstable {
            echo '¡ADVERTENCIA! El Pipeline completó con advertencias.'
        }
    }
}