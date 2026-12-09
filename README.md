# 📰 NotiPoliWeb

Aplicación web tipo periódico digital desarrollada como proyecto del módulo **Desarrollo de Front-end**. Permite a los usuarios explorar noticias, guardar favoritos, publicar sus propias experiencias y gestionar su cuenta.

> **Arquitectura de 3 servicios Docker + 3 Servicios CI/CD (Jenkins, GitHub Actions, GitLab CI)**

---

## 📋 Descripción

**NotiPoliWeb** es una plataforma colaborativa donde los usuarios pueden:

- 📖 Explorar noticias clasificadas en cuatro categorías: **Educación, Tecnología, Turismo y Comercial**.
- ♥ Guardar noticias en favoritos (persistencia por usuario).
- ✍ Publicar sus propias noticias (Mini CRUD).
- 🗑 Eliminar únicamente las noticias que ellos mismos han creado.
- 👤 Registrarse, iniciar sesión y gestionar su cuenta.
- 📬 Contactar al equipo mediante un formulario validado.

---

## 🏗 Arquitectura de 3 Servicios (Separación del Monolito)

La aplicación se ha separado en **3 servicios independientes** contenerizados con Docker:

```
┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐
│   front-react       │────▶│    back-nest        │────▶│    bd-postgres      │
│   (Nginx + React)   │     │    (NestJS + TS)    │     │    (PostgreSQL 15)  │
│   Puerto: 3001      │     │    Puerto: 3000     │     │    Puerto: 5432     │
└─────────────────────┘     └─────────────────────┘     └─────────────────────┘
        │                           │                           │
        ▼                           ▼                           ▼
   Servidor estático            API REST +                   Base de datos
   SPA (React Router)           TypeORM                      Persistente
```

| Servicio | Tecnología | Puerto | Descripción |
|----------|------------|--------|-------------|
| **front-react** | React 19 + Vite + Nginx | 3001 | Frontend SPA servido por Nginx |
| **back-nest** | NestJS + TypeORM | 3000 | API REST con validación y CORS |
| **bd-postgres** | PostgreSQL 15 | 5432 | Base de datos relacional |

---

## 🔄 Integración Continua (3 Servicios CI/CD)

### Servicios CI Activos

| Servicio | Tipo | URL | Estado |
|----------|------|-----|--------|
| **GitHub Actions** | Nube | https://github.com/Cronos186/NotiPoliWeb/actions | ✅ Activo |
| **GitLab CI** | Nube | https://gitlab.com/Cronos186/NotiPoliWeb/pipelines | ✅ Activo |
| **Jenkins** | Local | http://localhost:8080 | ✅ Activo |

### Pipeline Unificado (6 Etapas)

Todos los 3 CI ejecutan el mismo flujo de 6 etapas:

```mermaid
graph TD
    A[Push/PR] --> B[lint-and-typecheck]
    B --> C[unit-tests + coverage]
    C --> D[coverage-check ≥80%]
    D --> E[integration-tests]
    E --> F[smoke-tests]
    F --> G[docker-build]
```

| Etapa | GitHub Actions | Jenkins | GitLab CI |
|-------|----------------|---------|-----------|
| lint-and-typecheck | 29s | 2m 4s* | 1m 15s |
| unit-tests | 1m 33s | 2m 4s* | 2m 24s |
| coverage-check | 7s | 0.47s | 42s |
| integration-tests | 1m 9s | 52s | 1m 40s |
| smoke-tests | 1m 21s | 33s | 1m 47s |
| docker-build | 1m 7s | 1s | 1m 21s |
| **TOTAL** | **5m 46s** | **3m 14s** | **7m 19s** |

*Jenkins ejecuta lint y tests en paralelo

### Configuración Compartida

- **Docker Compose CI**: `docker-compose.ci.yml` (usado por los 3 CI)
- **Variables**: `DB_USER`, `DB_PASS`, `DB_NAME`, `NODE_VERSION=24`
- **Healthchecks**: PostgreSQL (pg_isready), Backend (curl /usuarios), Frontend (curl /)

---

## 🚀 Puesta en marcha

### Requisitos
- **Docker** y **Docker Compose** instalados
- Puertos libres: **3001**, **3000**, **5432**

---

### Opción A: Con Docker Compose Unificado (Recomendado - 1 comando)

Desde la raíz del proyecto (donde está `docker-compose.yml` y `.env`):

```bash
# 1. Crear .env desde plantilla (primera vez)
cp .env.example .env

# 2. Levantar los 3 servicios con healthchecks y red compartida
docker compose up -d
```

**Verificar que todo está corriendo:**
```bash
docker ps
# Deberías ver 3 contenedores: notipoli-db, notipoli-back, notipoli-front

# Ver estado de salud
docker compose ps
```

**URLs de acceso:**
- 🌐 **Frontend:** http://localhost:3001
- 🔧 **Backend API:** http://localhost:3000
- 🗄️ **Base de datos:** localhost:5432 (user/password, db: notipolibd)

> **Comunicación interna:** Los servicios se hablan por **nombre de servicio** en la red `notipoli-net`:
> - `front-react` → `back-nest:3000` (via `REACT_APP_API_URL=http://back-nest:3000`)
> - `back-nest` → `db:5432` (via `DB_HOST=db`)

---

### Opción B: Scripts de automatización (Windows PowerShell)

```powershell
# Levantar todo (BD → Back → Front con healthchecks)
.\start-notipoli.ps1

# Parar todo
.\stop-notipoli.ps1
```

---

### Opción C: Desarrollo local (sin Docker)

**Backend:**
```bash
cd back-nest
cp .env.example .env  # si existe, o crear .env con variables de BD
npm install
npm run start:dev     # http://localhost:3000
```

**Frontend:**
```bash
cd front-react
npm install
npm run dev           # http://localhost:5173 (proxy a backend en 3000)
```

**Base de datos:** Requiere PostgreSQL local corriendo en puerto 5432 con BD `notipolibd`, user `user`, pass `password`.

---

### Parar y limpiar

```bash
# Parar todos los servicios (compose unificado)
docker compose down

# Limpiar volúmenes (⚠️ borra datos de la BD)
docker compose down -v

# Opción legacy: parar compose individuales
# docker-compose -f front-react/docker-compose.yml down
# docker-compose -f back-nest/docker-compose.yml down
# docker-compose -f bd-postgres/docker-compose.yml down
```

---

## ⚙️ Variables de entorno

### Archivo `.env` en la raíz (para `docker-compose.yml` unificado)
```env
# Copia desde .env.example y ajusta si necesario
DB_USER=user
DB_PASS=password
DB_NAME=notipolibd
```

### back-nest/.env (para desarrollo local sin Docker)
```env
DB_HOST=localhost          # En Docker compose unificado usa 'db'
DB_PORT=5432
DB_USER=user
DB_PASS=password
DB_NAME=notipolibd
PORT=3000
```

### front-react/.env (para desarrollo local con Vite)
```env
REACT_APP_API_URL=http://localhost:3000   # En Docker compose unificado: http://back-nest:3000
```

### bd-postgres (docker-compose.yml individual)
```yaml
environment:
  POSTGRES_USER: user
  POSTGRES_PASSWORD: password
  POSTGRES_DB: notipolibd
```

> **Nota:** Cada servicio tiene su `.env.example` con valores de plantilla. Copia a `.env` y ajusta.

---

## 👤 Usuarios de prueba (seed automático)

Los datos semilla se cargan automáticamente la primera vez que el backend inicia:

| Correo | Contraseña |
|--------|------------|
| `juan@mail.com` | `123456` |
| `maria@mail.com` | `123456` |
| `carlos@mail.com` | `123456` |
| `ana@mail.com` | `123456` |

---

## 🛠 Tecnologías utilizadas

| Capa | Tecnología | Uso |
|------|------------|-----|
| **Frontend** | React 19 + TypeScript | Componentes y composición |
|  | Material UI (MUI) 9 | Sistema de componentes y theming |
|  | Vite 8 | Build y dev server |
|  | React Router 7 | Enrutado SPA |
|  | Vitest + Testing Library | Pruebas unitarias |
| **Backend** | NestJS 10 | Framework API REST |
|  | TypeORM + PostgreSQL | ORM y base de datos |
|  | class-validator | Validación de DTOs |
| **Infra** | Docker + Docker Compose | Contenerización y orquestación |
|  | Nginx (Alpine) | Servidor estático producción |
|  | PostgreSQL 15 | Base de datos relacional |
| **CI/CD** | GitHub Actions | CI en la nube (5m 46s) |
|  | GitLab CI | CI en la nube + Docker Hub (7m 19s) |
|  | Jenkins | CI local (3m 14s) |

---

## 📁 Estructura del proyecto (3 servicios + CI/CD)

```
notipoli-web/
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions Workflow
├── .gitlab-ci.yml                 # GitLab CI Pipeline
├── Jenkinsfile                    # Jenkins Pipeline
├── docker-compose.yml             # Desarrollo local (3 servicios)
├── docker-compose.ci.yml          # CI/CD (3 contenedores + healthchecks)
├── FLUJO_COMPLETO_CI.md           # Documento flujo CI/CD + diagramas Mermaid
├── main_entrega3_final.tex        # Documento final consolidado (LaTeX)
├── main_entrega3_final.pdf        # PDF generado (39 páginas)
├── capturas_ci/                   # Evidencias visuales CI/CD
├── CHANGELOG.md                   # Historial de cambios (Keep a Changelog)
├── comparacion-herramientas.md    # Comparación Jenkins vs GH Actions vs GitLab CI
├── problemas-solucionados.md      # 5 problemas técnicos resueltos
├── responsabilidades-opiniones.md # Responsabilidades y opiniones
├── bd-postgres/                   # Servicio: Base de datos
│   ├── docker-compose.yml
│   └── data/
├── back-nest/                     # Servicio: Backend API
│   ├── src/
│   │   ├── main.ts                # Bootstrap + CORS config
│   │   ├── app.module.ts          # Módulo raíz + TypeORM
│   │   ├── seed.ts                # Seed automático al iniciar
│   │   ├── noticias/              # Módulo noticias (CRUD)
│   │   └── usuarios/              # Módulo usuarios (auth, favoritos)
│   ├── docker-compose.yml
│   ├── Dockerfile                 # Build multi-stage
│   ├── .env
│   └── package.json
├── front-react/                   # Servicio: Frontend SPA
│   ├── src/
│   │   ├── components/            # UI reutilizable
│   │   ├── context/               # Estado global (Auth, Noticias, Notif)
│   │   ├── hooks/                 # Custom hooks
│   │   ├── pages/                 # Vistas por ruta
│   │   ├── services/              # Llamadas API (authService, etc.)
│   │   ├── utils/                 # Validaciones, fechas
│   │   └── main.tsx               # Entry point
│   ├── docker-compose.yml
│   ├── Dockerfile                 # Build multi-stage (Node → Nginx)
│   ├── nginx.conf                 # Config SPA routing
│   └── package.json
├── start-notipoli.ps1             # Script PowerShell: subir todo
├── stop-notipoli.ps1              # Script PowerShell: bajar todo
├── .env.example                   # Plantilla variables entorno
├── .gitignore
└── README.md
```

---

## 🌐 Comunicación entre servicios

```mermaid
flowchart LR
    A[Browser] -->|HTTP :3001| B[Nginx\nfront-react]
    B -->|API calls\nREACT_APP_API_URL| C[NestJS\nback-nest:3000]
    C -->|TypeORM\nDB_HOST=db| D[(PostgreSQL\ndb:5432)]
```

- **Frontend → Backend:** `fetch()` a `http://back-nest:3000/...` (configurado en `REACT_APP_API_URL=http://back-nest:3000`)
- **Backend → BD:** TypeORM conecta a `db:5432` (nombre de servicio en red `notipoli-net`)
- **CORS:** Backend configurado para permitir `http://localhost:3001`
- **Red Docker:** Todos los servicios comparten la red `notipoli-net` (bridge)

---

## 🔁 Flujo de registro de usuario

1. Usuario completa formulario en `/registro` (front-react)
2. `TarjetaAuth` valida cliente → `authService.registrarUsuario()`
3. `POST /usuarios` → back-nest `UsuariosController.create()`
4. `UsuariosService.create()` → TypeORM `save()` → PostgreSQL
5. Respuesta 201 → Front crea sesión → Redirige a `/favoritos`

---

## 🧭 Rutas de la aplicación

| Ruta | Vista | Acceso |
|------|-------|--------|
| `/` | Inicio con noticias destacadas | Público |
| `/noticias` | Listado con filtros por categoría | Público |
| `/noticias/:id` | Detalle de una noticia + relacionadas | Público |
| `/favoritos` | Mis favoritos | Requiere sesión |
| `/gestionar-noticias` | Crear + listar mis noticias + comunidad | Requiere sesión |
| `/contacto` | Formulario de contacto | Público |
| `/acerca-de` | Información y estadísticas | Público |
| `/login` · `/registro` | Autenticación | Público |

---

## 📚 Documentación del Proyecto

| Documento | Descripción |
|-----------|-------------|
| **main_entrega3_final.pdf** | Documento final consolidado (39 págs, LaTeX + APA) |
| **main_entrega3_final.tex** | Código fuente LaTeX del documento final |
| **FLUJO_COMPLETO_CI.md** | Flujo CI/CD completo + diagramas Mermaid |
| **CHANGELOG.md** | Historial de cambios (v1.0.0, v2.0.0, v3.0.0) |
| **comparacion-herramientas.md** | Comparación detallada 3 herramientas CI |
| **problemas-solucionados.md** | 5 problemas técnicos con causa/solución/evidencia |
| **responsabilidades-opiniones.md** | Rol único + opiniones (Jenkins 8.5, GH Actions 7, GitLab 6) |

---

## ✅ Pruebas

```bash
# Frontend
cd front-react && npm test

# Backend
cd back-nest && npm test

# Cobertura (requiere ≥ 80% global ponderada)
cd front-react && npm run test -- --coverage
cd back-nest && npm run test -- --coverage
```

---

## 📦 Build de producción

```bash
# Frontend (genera dist/ para Nginx)
cd front-react && npm run build

# Backend (compila TypeScript)
cd back-nest && npm run build

# Imágenes Docker (producción)
docker compose build
```

---

## 🔗 Enlaces Importantes

- **Repositorio GitHub:** https://github.com/Cronos186/NotiPoliWeb
- **GitHub Actions:** https://github.com/Cronos186/NotiPoliWeb/actions
- **GitLab CI:** https://gitlab.com/Cronos186/NotiPoliWeb/pipelines
- **Jenkins (Local):** http://localhost:8080

---

## 👥 Autoría

Proyecto académico del módulo **Desarrollo de Front-end** + **Integración Continua**.
Repositorio: https://github.com/Cronos186/NotiPoliWeb

**Entregas:**
- **Entrega 1** (Nov 2026): Arquitectura Docker 3 contenedores
- **Entrega 2** (Nov 2026): Jenkins CI/CD Pipeline
- **Entrega 3** (Dic 2026): Plataforma integrada 3 CI/CD + Documento final

---

*Última actualización: 8 de Diciembre de 2026*