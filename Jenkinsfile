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
            agent {
                docker { image 'node:20' }
            }
            steps {
                echo '=== EJECUTANDO: Lint y Typecheck ==='
                sh '''
                    cd front-react && npm ci && npm run typecheck
                    cd back-nest && npm ci && npm run typecheck
                '''
            }
        }

        stage('2. Tests Unitarios') {
            agent {
                docker { image 'node:20' }
            }
            steps {
                echo '=== EJECUTANDO: Tests Unitarios y Cobertura ==='
                sh '''
                    cd front-react && npm ci && CI=true npm run test -- --coverage
                    cd back-nest && npm ci && CI=true npm run test -- --coverage
                '''
            }
        }

        stage('3. Tests de Integración (Docker)') {
            agent any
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
            agent any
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
