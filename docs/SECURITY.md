# Security

This document outlines security controls and operational guidance for the platform. It complements application logic by defining expectations for secrets handling, authentication, authorization, transport security, and data protection.

## Secrets Management

- Local: `.env` for development only; never commit secrets. Example keys are in `.env.example`.
- Kubernetes: use `Secret` resources; mount as env vars. Enforce runtime-only access; restrict RBAC.
- Rotation: prefer short-lived credentials where possible; roll secrets on schedule or incident.

## Authentication

- JWT tokens include `sub`, `tenant_id`, and `roles` (OWNER/ADMIN/MEMBER).
- Algorithms: default `HS256` (shared secret). Recommended `RS256` in production for key separation.
- Rotation: maintain a key set; accept old and new keys for a grace window. Document `kid` in JWT header when using RS256.
- TTLs: `access_token` ~60 minutes; `refresh_token` ~7 days by default. Support configurable TTLs.
- Clock skew: allow ≤2 minutes skew during validation.

## Password Policy

- Store using Argon2id (preferred) or BCrypt with work factor ≥10.
- Minimum strength: length ≥10, mixed case, digits, symbols; forbid common breached passwords.
- Rate limiting: enforce per-IP and per-user limits at gateway for login endpoints.
- Account safety: lockout/backoff after repeated failures; email notification on suspicious activity.

## RBAC Model

- Tenancy-bound roles per membership. A user may hold different roles across tenants.
- Actions by role:

| Action | OWNER | ADMIN | MEMBER |
|---|---|---|---|
| Create/delete tenant | Yes | No | No |
| Invite/remove members | Yes | Yes | No |
| Change roles | Yes | Yes (cannot demote OWNER) | No |
| Create/delete channels | Yes | Yes | Limited (own/if allowed) |
| Post messages | Yes | Yes | Yes |
| Upload/download files | Yes | Yes | Yes |

Gateway validates JWT; services perform domain-specific authorization checks.

## Transport and CORS

- TLS required at ingress; use strong ciphers and HTTP/2. Enable HSTS in production.
- CORS: allow only trusted origins; default `http://localhost:5173` for dev.
- Strip `Cookie` headers at gateway; prefer Authorization headers only.

## API and Rate Limiting

- Token-bucket rate limiting at gateway:
  - Per-IP baseline limit (e.g., 600 req/min)
  - Per-user higher limit (e.g., 1200 req/min) for authenticated requests
- Exempt health and metrics endpoints where appropriate.

## Files and Presigned URLs

- Presign only for whitelisted content types and size limit; default TTL ~900s.
- Validate metadata server-side post-upload; store immutable object keys.
- Optional ClamAV scanning (toggle via `CLAMAV_ENABLED`); quarantine/flag on detection.
- Use unique, unguessable `object_key` per upload; never trust client-provided paths.

## Logging and Privacy

- JSON logs; ensure PII minimization and redaction. Do not log secrets, tokens, or passwords.
- Correlate requests with trace IDs (OpenTelemetry) for incident analysis.

## Dependency and Image Security

- Enable Dependabot for Maven/Node updates.
- Scan container images and dependencies in CI; fail builds on critical vulnerabilities.

## Key Rotation Procedure (RS256)

1. Generate new key pair; publish public key to validation set (with new `kid`).
2. Update auth-service to sign with new private key and `kid`.
3. Monitor token acceptance; after grace window, remove old key from validation set.

## Incident Response

- On suspected key leakage: revoke tokens, rotate keys immediately, audit access logs.
- On data breach: follow regulatory notification guidelines; rotate all possibly affected secrets.

 
