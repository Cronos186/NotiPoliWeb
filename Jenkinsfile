pipeline {
    agent any

    environment {
        DB_USER = 'user'
        DB_PASS = 'password'
        DB_NAME = 'notipolibd'
        NODE_ENV = 'test'
        IMAGE_NAME = 'notipoli-web'
    }

    stages {
        stage('1. Lint y Typecheck') {
            steps {
                echo '=== EJECUTANDO: Lint y Typecheck ==='
                sh '''
                    docker compose -f docker-compose.ci.yml run --rm front-react npm ci
                    docker compose -f docker-compose.ci.yml run --rm front-react npm run typecheck
                    docker compose -f docker-compose.ci.yml run --rm back-nest npm ci
                    docker compose -f docker-compose.ci.yml run --rm back-nest npm run typecheck
                '''
            }
        }

        stage('2. Tests Unitarios') {
            steps {
                echo '=== EJECUTANDO: Tests Unitarios y Cobertura ==='
                sh '''
                    docker compose -f docker-compose.ci.yml run --rm front-react npm run test -- --coverage
                    docker compose -f docker-compose.ci.yml run --rm back-nest npm run test -- --coverage
                '''
            }
        }

        stage('3. Tests de Integración (Docker)') {
            steps {
                echo '=== EJECUTANDO: Integración con Docker Compose ==='
                sh '''
                    docker compose -f docker-compose.ci.yml build
                    docker compose -f docker-compose.ci.yml up -d
                    sleep 30
                    docker compose -f docker-compose.ci.yml ps
                    docker exec notipoli-back-ci npm run test:integration
                '''
            }
            post {
                always {
                    sh 'docker compose -f docker-compose.ci.yml down -v || true'
                }
            }
        }

        stage('4. Build Imágenes Docker') {
            steps {
                echo '=== EJECUTANDO: Build de Producción ==='
                sh '''
                    docker compose build
                    docker images | grep notipoli-web || true
                '''
            }
        }
    }

    post {
        success {
            echo '✅ Jenkins CI: Pipeline completado con éxito!'
        }
        failure {
            echo '❌ Jenkins CI: El pipeline ha fallado.'
        }
    }
}
