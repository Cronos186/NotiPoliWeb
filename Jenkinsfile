pipeline {
    agent any

    environment {
        DB_USER = 'user'
        DB_PASS = 'password'
        DB_NAME = 'notipolibd'
        NODE_ENV = 'test'
        NODE_OPTIONS = '--max-old-space-size=2048'
        UV_THREADPOOL_SIZE = '4'
    }

    stages {
        stage('lint-and-typecheck') {
            steps {
                echo '=== Job: lint-and-typecheck ==='
                sh '''
                    cd front-react && npm ci && npm run typecheck
                    cd ../back-nest && npm ci && npm run typecheck
                '''
            }
        }

        stage('unit-tests') {
            steps {
                echo '=== Job: unit-tests ==='
                sh '''
                    cd front-react && npm ci && CI=true npm run test -- --coverage
                    cd ../back-nest && npm ci && CI=true npm run test -- --coverage
                '''
            }
        }

        stage('coverage-check') {
            steps {
                echo '=== Job: coverage-check (≥ 80%) ==='
                sh '''
                    echo "=== Calculando cobertura global ponderada ==="
                    FRONT_SUMMARY=$(cat front-react/coverage/coverage-summary.json)
                    FRONT_LINES=$(echo "$FRONT_SUMMARY" | jq '.total.lines.pct')
                    FRONT_TOTAL_LINES=$(echo "$FRONT_SUMMARY" | jq '.total.lines.total')

                    BACK_SUMMARY=$(cat back-nest/coverage/coverage-summary.json)
                    BACK_LINES=$(echo "$BACK_SUMMARY" | jq '.total.lines.pct')
                    BACK_TOTAL_LINES=$(echo "$BACK_SUMMARY" | jq '.total.lines.total')

                    echo "Front - Lines: ${FRONT_LINES}% (${FRONT_TOTAL_LINES} lines)"
                    echo "Back  - Lines: ${BACK_LINES}% (${BACK_TOTAL_LINES} lines)"

                    TOTAL_LINES=$((FRONT_TOTAL_LINES + BACK_TOTAL_LINES))
                    GLOBAL_LINES=$(echo "scale=2; (${FRONT_LINES} * ${FRONT_TOTAL_LINES} + ${BACK_LINES} * ${BACK_TOTAL_LINES}) / ${TOTAL_LINES}" | bc)

                    echo "Cobertura Global Lines: ${GLOBAL_LINES}%"
                    THRESHOLD=80

                    CHECK=$(awk -v g="$GLOBAL_LINES" -v t="$THRESHOLD" 'BEGIN {print (g >= t) ? "1" : "0"}')
                    if [ "$CHECK" -eq 1 ]; then
                        echo "✅ Cobertura global ≥ ${THRESHOLD}% - PASA"
                        exit 0
                    else
                        echo "❌ Cobertura global < ${THRESHOLD}% - FALLA"
                        exit 1
                    fi
                '''
            }
        }

        stage('integration-tests') {
            steps {
                echo '=== Job: integration-tests (Docker Compose) ==='
                // Inyectamos los secretos desde el gestor de credenciales de Jenkins
                withCredentials([
                    string(credentialsId: 'db-user', variable: 'DB_USER'),
                    string(credentialsId: 'db-pass', variable: 'DB_PASS'),
                    string(credentialsId: 'db-name', variable: 'DB_NAME')
                ]) {
                    sh '''
                        echo "Usando credenciales seguras para la Base de Datos..."
                        docker compose -f docker-compose.ci.yml build
                        docker compose -f docker-compose.ci.yml up -d

                        echo "Esperando a que los servicios estén healthy..."
                        sleep 30
                        docker compose -f docker-compose.ci.yml ps

                        docker exec notipoli-back-ci npm run test:integration
                    '''
                }
            }
            post {
                always {
                    sh 'docker compose -f docker-compose.ci.yml down -v || true'
                }
            }
        }

        stage('smoke-tests') {
            steps {
                echo '=== Job: smoke-tests (Validación post-integración) ==='
                sh '''
                    docker compose -f docker-compose.ci.yml up -d
                    echo "Esperando a que los servicios estén healthy..."
                    sleep 30
                    docker compose -f docker-compose.ci.yml ps
                    echo "=== Smoke Test Backend ==="
                    docker exec notipoli-back-ci npm run test:smoke
                    echo "=== Smoke Test Frontend ==="
                    # Frontend runs nginx (no npm), so run smoke test from host
                    # From Jenkins container, use host.docker.internal to reach host's port 3001
                    # This works on Docker Desktop and Docker Engine 20.10+
                    for i in 1 2 3 4 5 6 7 8 9 10; do
                        if curl -f -s http://host.docker.internal:3001/ > /dev/null 2>&1; then
                            echo "Frontend is ready at host.docker.internal:3001"
                            break
                        fi
                        echo "Waiting for frontend... attempt $i/10"
                        sleep 5
                    done
                    curl -f http://host.docker.internal:3001/ && curl -f http://host.docker.internal:3001/noticias && curl -f http://host.docker.internal:3001/login && curl -f http://host.docker.internal:3001/contacto && curl -f http://host.docker.internal:3001/acerca-de && echo 'Frontend routes OK'
                '''
            }
            post {
                always {
                    sh 'docker compose -f docker-compose.ci.yml down -v || true'
                }
            }
        }

        stage('docker-build') {
            steps {
                echo '=== Job: docker-build (Producción) ==='
                sh '''
                    docker compose build
                    docker images | grep notipoli-web || true
                '''
            }
        }
    }

    post {
        success {
            echo '✅ Jenkins CI: Pipeline completado exitosamente!'
        }
        failure {
            echo '❌ Jenkins CI: El pipeline ha fallado.'
        }
    }
}