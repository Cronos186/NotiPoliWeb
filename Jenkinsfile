pipeline {
    // Agente fijo con label (spec conocida + Docker + Node 24 + jq + bc + curl)
    agent any

    environment {
        DB_USER = 'user'
        DB_PASS = 'password'
        DB_NAME = 'notipolibd'
        NODE_ENV = 'test'
        NODE_OPTIONS = '--max-old-space-size=2048'
        UV_THREADPOOL_SIZE = '4'
        // Caché npm en volumen persistente del agente (equivalente a setup-node cache: npm)
        npm_config_cache = "${WORKSPACE}/.npm-cache"
    }

    stages {

        // =====================================================================
        // STAGE: test  (lint + unit en paralelo, equivalente a GitHub sin needs)
        // =====================================================================
        stage('test') {
            options { timeout(time: 20, unit: 'MINUTES') }

            parallel {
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
            }

            post {
                // Publicar artefactos de cobertura (equivalente a upload-artifact)
                always {
                    archiveArtifacts artifacts: 'front-react/coverage/**, back-nest/coverage/**', allowEmptyArchive: true
                }
            }
        }

        // =====================================================================
        // STAGE: coverage-check  (4 métricas, igual que GitHub/GitLab)
        // =====================================================================
        stage('coverage-check') {
            options { timeout(time: 5, unit: 'MINUTES') }

            steps {
                echo '=== Job: coverage-check (≥ 80%) ==='
                sh '''
                    echo "=== Calculando cobertura global ponderada ==="

                    FRONT_SUMMARY=$(cat front-react/coverage/coverage-summary.json)
                    FRONT_LINES=$(echo "$FRONT_SUMMARY" | jq '.total.lines.pct')
                    FRONT_STATEMENTS=$(echo "$FRONT_SUMMARY" | jq '.total.statements.pct')
                    FRONT_BRANCHES=$(echo "$FRONT_SUMMARY" | jq '.total.branches.pct')
                    FRONT_FUNCTIONS=$(echo "$FRONT_SUMMARY" | jq '.total.functions.pct')
                    FRONT_TOTAL_LINES=$(echo "$FRONT_SUMMARY" | jq '.total.lines.total')

                    BACK_SUMMARY=$(cat back-nest/coverage/coverage-summary.json)
                    BACK_LINES=$(echo "$BACK_SUMMARY" | jq '.total.lines.pct')
                    BACK_STATEMENTS=$(echo "$BACK_SUMMARY" | jq '.total.statements.pct')
                    BACK_BRANCHES=$(echo "$BACK_SUMMARY" | jq '.total.branches.pct')
                    BACK_FUNCTIONS=$(echo "$BACK_SUMMARY" | jq '.total.functions.pct')
                    BACK_TOTAL_LINES=$(echo "$BACK_SUMMARY" | jq '.total.lines.total')

                    echo "Front - Lines: ${FRONT_LINES}% (${FRONT_TOTAL_LINES} lines)"
                    echo "Back  - Lines: ${BACK_LINES}% (${BACK_TOTAL_LINES} lines)"

                    TOTAL_LINES=$((FRONT_TOTAL_LINES + BACK_TOTAL_LINES))
                    GLOBAL_LINES=$(echo "scale=2; (${FRONT_LINES} * ${FRONT_TOTAL_LINES} + ${BACK_LINES} * ${BACK_TOTAL_LINES}) / ${TOTAL_LINES}" | bc)
                    GLOBAL_STATEMENTS=$(echo "scale=2; (${FRONT_STATEMENTS} * ${FRONT_TOTAL_LINES} + ${BACK_STATEMENTS} * ${BACK_TOTAL_LINES}) / ${TOTAL_LINES}" | bc)
                    GLOBAL_BRANCHES=$(echo "scale=2; (${FRONT_BRANCHES} * ${FRONT_TOTAL_LINES} + ${BACK_BRANCHES} * ${BACK_TOTAL_LINES}) / ${TOTAL_LINES}" | bc)
                    GLOBAL_FUNCTIONS=$(echo "scale=2; (${FRONT_FUNCTIONS} * ${FRONT_TOTAL_LINES} + ${BACK_FUNCTIONS} * ${BACK_TOTAL_LINES}) / ${TOTAL_LINES}" | bc)

                    echo ""
                    echo "=== COBERTURA GLOBAL (ponderada) ==="
                    echo "Lines:      ${GLOBAL_LINES}%"
                    echo "Statements: ${GLOBAL_STATEMENTS}%"
                    echo "Branches:   ${GLOBAL_BRANCHES}%"
                    echo "Functions:  ${GLOBAL_FUNCTIONS}%"
                    echo ""

                    THRESHOLD=80

                    CHECK_LINES=$(awk -v g="$GLOBAL_LINES" -v t="$THRESHOLD" 'BEGIN {print (g >= t) ? "1" : "0"}')
                    CHECK_STATEMENTS=$(awk -v g="$GLOBAL_STATEMENTS" -v t="$THRESHOLD" 'BEGIN {print (g >= t) ? "1" : "0"}')
                    CHECK_BRANCHES=$(awk -v g="$GLOBAL_BRANCHES" -v t="$THRESHOLD" 'BEGIN {print (g >= t) ? "1" : "0"}')
                    CHECK_FUNCTIONS=$(awk -v g="$GLOBAL_FUNCTIONS" -v t="$THRESHOLD" 'BEGIN {print (g >= t) ? "1" : "0"}')

                    if [ "$CHECK_LINES" -eq 1 ] && [ "$CHECK_STATEMENTS" -eq 1 ] && [ "$CHECK_BRANCHES" -eq 1 ] && [ "$CHECK_FUNCTIONS" -eq 1 ]; then
                        echo "✅ Cobertura global ≥ ${THRESHOLD}% - PASA"
                        exit 0
                    else
                        echo "❌ Cobertura global < ${THRESHOLD}% - FALLA"
                        echo "  Lines:      ${GLOBAL_LINES}% (requerido: ${THRESHOLD}%)"
                        echo "  Statements: ${GLOBAL_STATEMENTS}% (requerido: ${THRESHOLD}%)"
                        echo "  Branches:   ${GLOBAL_BRANCHES}% (requerido: ${THRESHOLD}%)"
                        echo "  Functions:  ${GLOBAL_FUNCTIONS}% (requerido: ${THRESHOLD}%)"
                        exit 1
                    fi
                '''
            }
        }

        // =====================================================================
        // STAGE: integration-tests  (healthchecks + verificación con curlimages/curl efímero)
        // =====================================================================
        stage('integration-tests') {
            options { timeout(time: 30, unit: 'MINUTES') }

            steps {
                echo '=== Job: integration-tests (Docker Compose) ==='
                withCredentials([
                    string(credentialsId: 'db-user', variable: 'DB_USER'),
                    string(credentialsId: 'db-pass', variable: 'DB_PASS'),
                    string(credentialsId: 'db-name', variable: 'DB_NAME')
                ]) {
                    sh '''
                        echo "== Build stack completo =="
                        docker compose -f docker-compose.ci.yml build

                        echo "== Levantar servicios =="
                        docker compose -f docker-compose.ci.yml up -d || { docker compose -f docker-compose.ci.yml logs; exit 1; }

                        echo "== Esperar healthchecks (máx 90s) =="
                        HEALTHY_COUNT=0
                        for i in $(seq 1 18); do
                            STATUS=$(docker compose -f docker-compose.ci.yml ps --format '{{.Name}} {{.Health}}')
                            echo "Estado ($i/18): $STATUS"

                            if echo "$STATUS" | grep -q "unhealthy"; then
                                echo "❌ Servicio unhealthy detectado"
                                docker compose -f docker-compose.ci.yml logs --tail 30
                                exit 1
                            fi

                            if echo "$STATUS" | grep -q "starting"; then
                                sleep 5
                                continue
                            fi

                            HEALTHY_COUNT=$(echo "$STATUS" | grep -c "healthy" || true)
                            if [ "$HEALTHY_COUNT" -eq 3 ]; then
                                echo "✅ Los 3 servicios están healthy"
                                break
                            fi
                            sleep 5
                        done

                        if [ "$HEALTHY_COUNT" -ne 3 ]; then
                            echo "❌ Timeout: servicios no alcanzaron estado healthy"
                            docker compose -f docker-compose.ci.yml ps
                            docker compose -f docker-compose.ci.yml logs --tail 30
                            exit 1
                        fi

                        # Pequeña pausa para estabilizar nginx antes de smoke tests
                        sleep 5

                        # Obtener la red de compose una sola vez (para los contenedores efímeros)
                        COMPOSE_NET=$(docker compose -f docker-compose.ci.yml ps --format '{{.Name}}' | head -1 | xargs -I{} docker inspect -f '{{range .NetworkSettings.Networks}}{{.NetworkID}}{{end}}' {})
                        echo "Red de compose: ${COMPOSE_NET}"

                        echo "== Verificar conectividad Backend (curlimages/curl efímero) =="
                        docker run --rm --network "$COMPOSE_NET" curlimages/curl:latest -fsS http://back-nest:3000/usuarios \
                            || { docker compose -f docker-compose.ci.yml logs back-nest --tail 20; exit 1; }
                        echo "✅ Backend OK"

                        echo "== Verificar conectividad Frontend (curlimages/curl efímero) =="
                        # Retry logic para manejar timing de nginx
                        for i in 1 2 3 4 5 6 7 8 9 10; do
                            if docker run --rm --network "$COMPOSE_NET" curlimages/curl:latest -fsS http://front-react:3001/; then
                                echo "✅ Frontend OK"
                                break
                            fi
                            echo "⚠️  Frontend no disponible, reintentando... ($i/10)"
                            [ $i -lt 10 ] && sleep 3
                            [ $i -eq 10 ] && { docker compose -f docker-compose.ci.yml logs front-react --tail 20; exit 1; }
                        done

                        echo "== Tests de integración backend =="
                        docker exec notipoli-back-ci npm run test:integration

                        echo "== Tests de Smoke (dentro del stack) =="
                        docker exec notipoli-back-ci npm run test:smoke
                    '''
                }
            }

            post {
                always {
                    sh 'docker compose -f docker-compose.ci.yml down -v || true'
                }
                failure {
                    sh 'docker compose -f docker-compose.ci.yml logs --tail 50 || true'
                }
            }
        }

        // =====================================================================
        // STAGE: smoke-tests  (build + healthchecks + verificación con curlimages/curl efímero)
        // =====================================================================
        stage('smoke-tests') {
            options { timeout(time: 30, unit: 'MINUTES') }

            steps {
                echo '=== Job: smoke-tests (Validación post-integración) ==='
                withCredentials([
                    string(credentialsId: 'db-user', variable: 'DB_USER'),
                    string(credentialsId: 'db-pass', variable: 'DB_PASS'),
                    string(credentialsId: 'db-name', variable: 'DB_NAME')
                ]) {
                    sh '''
                        echo "== Build stack para smoke =="
                        docker compose -f docker-compose.ci.yml build

                        echo "== Levantar stack =="
                        docker compose -f docker-compose.ci.yml up -d || { docker compose -f docker-compose.ci.yml logs; exit 1; }

                        echo "== Esperar healthchecks (máx 90s) =="
                        HEALTHY_COUNT=0
                        for i in $(seq 1 18); do
                            STATUS=$(docker compose -f docker-compose.ci.yml ps --format '{{.Name}} {{.Health}}')
                            echo "Estado ($i/18): $STATUS"

                            if echo "$STATUS" | grep -q "unhealthy"; then
                                echo "❌ Servicio unhealthy detectado"
                                docker compose -f docker-compose.ci.yml logs --tail 30
                                exit 1
                            fi

                            if echo "$STATUS" | grep -q "starting"; then
                                sleep 5
                                continue
                            fi

                            HEALTHY_COUNT=$(echo "$STATUS" | grep -c "healthy" || true)
                            if [ "$HEALTHY_COUNT" -eq 3 ]; then
                                echo "✅ Los 3 servicios están healthy"
                                break
                            fi
                            sleep 5
                        done

                        if [ "$HEALTHY_COUNT" -ne 3 ]; then
                            echo "❌ Timeout: servicios no alcanzaron estado healthy"
                            docker compose -f docker-compose.ci.yml ps
                            docker compose -f docker-compose.ci.yml logs --tail 30
                            exit 1
                        fi

                        # Pequeña pausa para estabilizar nginx antes de smoke tests
                        sleep 5

                        # Obtener la red de compose una sola vez
                        COMPOSE_NET=$(docker compose -f docker-compose.ci.yml ps --format '{{.Name}}' | head -1 | xargs -I{} docker inspect -f '{{range .NetworkSettings.Networks}}{{.NetworkID}}{{end}}' {})
                        echo "Red de compose: ${COMPOSE_NET}"

                        echo "=== Smoke Test Backend (curlimages/curl efímero) ==="
                        docker run --rm --network "$COMPOSE_NET" curlimages/curl:latest -fsS http://back-nest:3000/usuarios \
                            || { docker compose -f docker-compose.ci.yml logs back-nest --tail 30; exit 1; }
                        echo "✅ Backend OK"

                        echo "=== Smoke Test Frontend (curlimages/curl efímero) ==="
                        # Retry logic para manejar timing de nginx
                        for i in 1 2 3 4 5 6 7 8 9 10; do
                            if docker run --rm --network "$COMPOSE_NET" curlimages/curl:latest -fsS http://front-react:3001/; then
                                echo "✅ Frontend OK"
                                break
                            fi
                            echo "⚠️  Frontend no disponible, reintentando... ($i/10)"
                            [ $i -lt 10 ] && sleep 3
                            [ $i -eq 10 ] && { docker compose -f docker-compose.ci.yml logs front-react --tail 20; exit 1; }
                        done

                        # Verificar rutas críticas del frontend
                        echo "=== Verificar rutas frontend críticas ==="
                        for route in "" "noticias" "login" "contacto" "acerca-de"; do
                            if docker run --rm --network "$COMPOSE_NET" curlimages/curl:latest -fsS "http://front-react:3001/$route"; then
                                echo "✅ Ruta /$route OK"
                            else
                                echo "⚠️  Ruta /$route fallida, reintentando..."
                                sleep 2
                                docker run --rm --network "$COMPOSE_NET" curlimages/curl:latest -fsS "http://front-react:3001/$route" || exit 1
                            fi
                        done
                        echo "✅ Todas las rutas frontend OK"

                        echo "=== Smoke Test Backend (npm) ==="
                        docker exec notipoli-back-ci npm run test:smoke
                    '''
                }
            }

            post {
                always {
                    sh 'docker compose -f docker-compose.ci.yml down -v || true'
                }
                failure {
                    sh 'docker compose -f docker-compose.ci.yml logs --tail 50 || true'
                }
            }
        }

        // =====================================================================
        // STAGE: docker-build  (producción)
        // =====================================================================
        stage('docker-build') {
            options { timeout(time: 30, unit: 'MINUTES') }

            steps {
                echo '=== Job: docker-build (Producción) ==='
                sh '''
                    docker compose build
                    docker images | grep notipoli-web || true
                    echo "Build completado exitosamente"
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