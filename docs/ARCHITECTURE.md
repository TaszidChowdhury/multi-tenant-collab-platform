# Architecture

This system is a multi-tenant, horizontally scalable collaboration platform with Slack-like chat and file sharing. It is designed with strong isolation, observability, and automation.

## High-Level Diagram

```mermaid
flowchart LR
  User -->|HTTP/WebSocket| Gateway
  subgraph Backend
    Gateway-->Auth
    Gateway-->Chat
    Gateway-->File
  end
  Chat<-->Redis[(Redis)]
  Auth-->PG[(Postgres)]
  Chat-->PG
  File-->PG
  File<-->MinIO[(MinIO S3)]
  OTEL[/OTEL Collector/]:::obs
  classDef obs fill:#f5f5ff,stroke:#6c6cff
  Gateway-->OTEL
  Auth-->OTEL
  Chat-->OTEL
  File-->OTEL
```

## Tenancy Strategy

- Global `public` schema: `tenants`, `users`, `memberships`
- Per-tenant schemas: `tenant_<uuid>` for `channels`, `messages`, `files`
- `X-Tenant-Id` header is required at the gateway and propagated to services
- Flyway migrations provision per-tenant schema via a helper procedure

## Realtime

- WebSocket/STOMP for client communication
- Redis pub/sub for message fan-out across chat-service instances
- Topics: `/topic/{tenantId}/channels/{channelId}` for subscriptions

## Security and RBAC

- JWT with `sub`, `tenant_id`, `roles`
- Roles: OWNER, ADMIN, MEMBER; gateway enforces JWT validity and tenant header; services perform domain-level checks

## Observability

- OpenTelemetry SDK in all services; OTLP to collector
- Micrometer Prometheus metrics (HTTP, DB pool, Redis, WS)
- JSON logs; dashboards for API latency, WS metrics, DB/Redis health

## Testing & CI/CD

- JUnit 5 unit/integration with Testcontainers
- Contract tests with Spring Cloud Contract
- Cypress E2E; k6 load scripts with parametric VUs and msg rates
- GitHub Actions build/test/package/deploy


