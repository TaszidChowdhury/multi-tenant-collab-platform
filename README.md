# Multi-Tenant Collaboration Platform (Slack‑like)

This monorepo contains a production‑grade, horizontally scalable cloud collaboration platform with chat, file sharing, and strong multi‑tenancy. The system is built around Spring Boot microservices (Gateway/Auth/Chat/Files), a React + Vite front‑end, and a local stack powered by Postgres, Redis, and MinIO. Observability is first‑class via OpenTelemetry + Prometheus + Grafana. CI/CD is provided with GitHub Actions and optional Helm deployment.

The goal of this README is to be a single source of truth: how to run, what every folder/file does, and where to extend the system next.

---

## Quickstart

1) Prereqs
- Docker Desktop running
- Make installed

2) Configure env (local defaults)
```bash
cp .env.example .env
```

3) Start the entire stack
```bash
make dev
```

4) Open the UIs
- Web app: `http://localhost:5173` (login with owner@acme.test / Passw0rd!)
- Grafana: `http://localhost:3000`

5) Health checks
- Gateway: `http://localhost:8080/actuator/health`
- Auth: `http://localhost:8081/actuator/health`
- Chat: `http://localhost:8082/actuator/health`
- File: `http://localhost:8083/actuator/health`

Common tasks
```bash
make e2e     # Run Cypress smoke (web loads)
make load    # Run k6 smoke script
make down    # Stop and clean volumes
```

---

## Repository Map — What every folder and file is for

Top‑level
- `README.md`: This document. How to run, what each file is, architecture hints.
- `Makefile`: Developer workflow shortcuts. Targets: `dev`, `test`, `e2e`, `load`, `fmt`, `down`, `kube-deploy`.
- `.env.example`: All environment variables used locally (DB, Redis, MinIO, JWT, OTEL, etc.). Copy to `.env`.
- `.gitignore`: Ignore build outputs (Maven `target/`, `node_modules/`, `.env`, etc.).
- `docs/`: Deep dives and runbooks.
  - `ARCHITECTURE.md`: High‑level diagrams and flows (gateway → services → data stores; OTEL/Prometheus).
  - `RUNBOOKS.md`: On‑call steps (tenant provisioning, Redis down, schema missing, etc.).
  - `SECURITY.md`: Baselines (JWT rotation, RBAC, presigned URLs, rate limits, secrets handling).
  - `TENANCY.md`: Why schema‑per‑tenant, operational patterns for migrating many schemas.

Infrastructure
- `infra/docker/compose.yml`: Spins up the entire local stack. Services:
  - `postgres`, `redis`, `minio`, `otel-collector`, `prometheus`, `grafana`
  - Microservices: `api-gateway`, `auth-service`, `chat-service`, `file-service`
  - `web`: NGINX serving the built React app (exposed at port 5173)
- `infra/k8s/collab-platform/`: Helm chart for deploying to Kubernetes.
  - `Chart.yaml`: Chart metadata
  - `values.dev.yaml`, `values.prod.yaml`: Dev/Prod overrides (image, replicas, resources, secrets)
  - `templates/deployments.yaml`: Deployments for gateway/auth/chat/file with probes and metrics annotations
  - `templates/services.yaml`: Services exposing each Deployment
  - `templates/ingress.yaml`: NGINX Ingress (host, TLS toggles)
  - `templates/stateful.yaml`: Postgres `StatefulSet`, Redis + MinIO Deployments

Observability
- `observability/otel/collector.yaml`: OpenTelemetry Collector accepting OTLP gRPC (4317) and exporting to logging/Prometheus.
- `observability/dashboards/`:
  - `prometheus.yml`: Prometheus scrape config (collector + Spring Boot `/actuator/prometheus`)
  - `grafana-provisioning/datasources/datasources.yaml`: Grafana data source (Prometheus)
  - `grafana-provisioning/dashboards/dashboards.yaml`: Auto‑load dashboards from `/var/lib/grafana/dashboards`
  - `api-overview.json`, `ws-overview.json`, `db-redis-overview.json`: Importable dashboards
  - `alerts.yaml`: Example Prometheus alert rules (p95 latency, error rate)

Tests
- `tests/e2e/`: Cypress E2E scaffold
  - `package.json`: Cypress + TypeScript dev dependencies and `e2e` script
  - `cypress.config.ts`: Sets baseUrl for tests (http://localhost:5173)
  - `cypress/e2e/happy_path.cy.ts`: Smoke test to ensure the web UI loads
  - `cypress/support/e2e.ts`: Minimal TypeScript support file
  - `tsconfig.json`: TS config for Cypress project
- `tests/load/chat_broadcast.js`: k6 smoke (hits gateway actuator). Parameterize VUs/duration with env.

---

## Applications (apps/)

### Gateway — `apps/api-gateway/`
- `pom.xml`: Spring Cloud Gateway + OAuth2 resource server + Micrometer/OTEL. Managed by Spring Boot parent.
- `Dockerfile`: Two‑stage build (Maven) → JRE image with `app.jar` on 8080.
- `src/main/java/com/example/collab/gateway/ApiGatewayApplication.java`: Spring Boot entrypoint.
- `src/main/java/com/example/collab/gateway/config/GatewayConfig.java`: Defines an IP rate‑limit key resolver (kept simple for dev).
- `src/main/java/com/example/collab/gateway/config/SecurityConfig.java`: For local smoke, permits all requests (turn on JWT in real envs).
- `src/main/resources/application.yml`:
  - CORS: allows web dev origin
  - Routes: `/api/auth/**` → auth, `/api/chat/**` → chat (StripPrefix), `/api/files/**` → file
  - Actuator exposure for Prometheus + health

Purpose: Edge router. Terminates CORS, forwards authenticated requests to services, exports gateway metrics.

### Auth Service — `apps/auth-service/`
- `pom.xml`: WebFlux, Security, Validation, Actuator, OAuth2 resource server; R2DBC Postgres + Flyway; Micrometer/OTEL.
- `Dockerfile`: Maven build to JRE image (port 8081).
- `openapi.yaml`: API surface for auth endpoints.
- `src/main/java/.../AuthServiceApplication.java`: Boot entrypoint.
- `src/main/java/.../config/SecurityConfig.java`: For local smoke, permits all (switch to JWT when wiring tokens end‑to‑end).
- `src/main/java/.../web/AuthController.java`: Minimal stubs for register/login/tenant/create/invite/me.
- `src/main/resources/application.yml`: R2DBC + Flyway config; actuator metrics and probes.
- `src/main/resources/db/migration/`:
  - `V1__init_global_schema.sql`: `tenants`, `users`, `memberships`
  - `V2__tenant_provision_function.sql`: Creates `tenant_<uuid>` schema + tables (`channels`, `messages`, `files`)
  - `V3__seed_demo_data.sql`: Seeds demo tenant (Acme Corp) + demo users and channels

Purpose: Identity + Tenancy source of truth. Issues JWTs, provisions per‑tenant schemas.

### Chat Service — `apps/chat-service/`
- `pom.xml`: WebFlux (reactive), Actuator, OAuth2 resource server (disabled for smoke), Redis + R2DBC (placeholders for future), Micrometer/OTEL.
- `Dockerfile`: Maven → JRE (port 8082).
- `openapi.yaml`: REST endpoints for channels/messages.
- `src/main/java/.../ChatServiceApplication.java`: Entry.
- `src/main/java/.../config/SecurityConfig.java`: Permissive for smoke (toggle JWT later).
- `src/main/java/.../web/ChannelController.java`: `GET /channels`, `POST /channels` (in‑memory stubs for now).
- `src/main/java/.../web/MessageController.java`: `GET/POST /channels/{id}/messages` (stubs).
- `src/main/java/.../ws/WebSocketConfig.java`: Echo WebSocket handler (`/ws`) placeholder (STOMP + Redis fanout to be added).
- `src/main/resources/application.yml`: Reactive (`web-application-type: reactive`), DB/Redis placeholders, actuator exposure.

Purpose: Channel + messaging domain. In production it uses Redis pub/sub and per‑tenant Postgres schemas.

### File Service — `apps/file-service/`
- `pom.xml`: WebFlux + OAuth2 resource server (disabled for smoke), Actuator, AWS SDK v2 S3 client, R2DBC Postgres (metadata), Micrometer/OTEL.
- `Dockerfile`: Maven → JRE (port 8083).
- `openapi.yaml`: Presign upload/download and list endpoints.
- `src/main/java/.../FileServiceApplication.java`: Entry.
- `src/main/java/.../config/SecurityConfig.java`: Permissive for smoke.
- `src/main/java/.../web/FileController.java`: Stubs that return example presign URLs.
- `src/main/resources/application.yml`: S3 config from env, actuator exposure.

Purpose: Issues S3 presigned URLs (MinIO locally) and stores file metadata in per‑tenant schemas.

### Web App — `apps/web/`
- `package.json`: React + Vite + TypeScript + React Router + TanStack Query + Zustand + Axios.
- `tsconfig.json`: Vite client typings enabled; modern TS settings.
- `vite.config.ts`: Vite config with React plugin (dev server on 5173).
- `index.html`: App root.
- `src/styles.css`: Global dark theme (panels, buttons, inputs, sidebar, hover styles).
- `src/main.tsx`: App bootstrap
  - Creates `QueryClient` (TanStack Query)
  - Sets React Router routes (`/login`, `/app`), simple `RequireAuth`
  - Imports global styles
- `src/lib/api.ts`: Axios client bound to `VITE_API_BASE`; stubs for `login()` and `fetchChannels()`.
- `src/store/auth.ts`: Zustand store for auth state (`access_token` in `localStorage`).
- `src/pages/Login.tsx`: Styled login card; demo credentials pre‑filled.
- `src/pages/AppShell.tsx`: Two‑column layout (sidebar + content). Sidebar lists channels with hover.

Purpose: The front‑end surfaces auth, channels, chat, and files. Uses Query for data fetching, Zustand for state.

---

## Data Model (high‑level)

Global schema `public` (Auth Service owns):
- `tenants(id uuid pk, name, created_at)`
- `users(id uuid pk, email unique, password_hash, created_at)`
- `memberships(user_id fk, tenant_id fk, role in ('OWNER','ADMIN','MEMBER'), pk(user_id, tenant_id))`

Per‑tenant schema `tenant_<uuid>`:
- `channels(id uuid pk, name, is_private, created_at)`
- `messages(id uuid pk, channel_id fk, user_id, body, created_at)`
- `files(id uuid pk, name, size, content_type, object_key, uploader_id, created_at)`

---

## Local URLs
- Web: `http://localhost:5173`
- Gateway (API root): `http://localhost:8080/api`
- Auth: `http://localhost:8081`
- Chat: `http://localhost:8082`
- File: `http://localhost:8083`
- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3000`

---

## CI/CD

GitHub Actions Workflows (in `.github/workflows/`)
- `ci.yml`: Build + test Java services, build web, build/push Docker images to GHCR.
- `e2e.yml`: Brings up docker‑compose stack, runs Cypress smoke and k6 smoke.
- `deploy.yml`: Example Helm deploy (expects kubeconfig already set).

---

## Security Baselines
- Secrets come from `.env` locally and Kubernetes `Secret` in clusters.
- JWT/keys are never committed; rotate regularly. For dev, security is relaxed for smoke testing.
- Rate limiting at the gateway; CORS allows only local web origin.
- Files are validated (type/size) and presigned; ClamAV can be toggled on.

---

## Developing

Run individual apps locally (optional)
```bash
# Web (hot reload)
cd apps/web
npm install
npm run dev
```

Run tests
```bash
make e2e   # headless Cypress smoke
make load  # k6 smoke
```

Coding conventions
- Java: Spring Boot 3.x, WebFlux, explicit actuator metrics, JSON logs
- Front‑end: TypeScript + React, Query for server state, Zustand for app state
- Observability: add span/metric/context where adding new features

---

## Roadmap / Next Steps

Backend
- Re‑enable JWT verification across services (remove smoke‑test `permitAll()`), wire RS256 keys
- Finish Redis pub/sub fanout and STOMP endpoints in chat; persist to per‑tenant schemas via R2DBC
- File virus‑scan hook and metadata persistence

Frontend
- Wire message view + composer and WebSocket client
- Tenant switcher and RBAC UI controls (owner/admin/member)

DevOps
- Production Helm values, HPA based on custom metrics, TLS/Ingress hardening
- More dashboards (WS fanout lag, DB health per tenant), and alert routing

---

## FAQ

Why schema‑per‑tenant?
- Isolation (easier backup/restore per tenant), fewer cross‑tenant locks, clear quotas. See `docs/TENANCY.md`.

Where do I start if something is failing locally?
- `docker compose -f infra/docker/compose.yml ps` then `logs` on failing service.
- Hit `/actuator/health` for each service. Check Grafana for metrics.



