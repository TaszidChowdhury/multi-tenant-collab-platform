# Tenancy

This document explains the schema-per-tenant strategy used by the platform and provides operational notes for provisioning, migrations, and scaling.

## Model Overview

- Global schema `public` stores identity and membership:
  - `tenants(id, name, created_at)`
  - `users(id, email, password_hash, created_at)`
  - `memberships(user_id, tenant_id, role)`
- Each tenant gets an isolated schema named `tenant_<uuid>` containing:
  - `channels(id, name, is_private, created_at)`
  - `messages(id, channel_id, user_id, body, created_at)`
  - `files(id, name, size, content_type, object_key, uploader_id, created_at)`

## Rationale

- Security: clear boundary; easier to apply per-tenant backup/restore and diagnostics.
- Performance: per-tenant indexes and vacuum; reduced cross-tenant contention.
- Data lifecycle: enable tenant-specific retention or archival policies.

Trade-offs:
- Migration complexity: schema changes must apply across many schemas.
- Cross-tenant analytics: requires union views or external warehouse.

## Provisioning Flow

1. `POST /auth/tenants` creates a row in `public.tenants`.
2. Auth-service calls `public.provision_tenant(tenant_id)` (Flyway-created function) which:
   - creates schema `tenant_<uuid>`
   - creates tables and indexes
3. Seed starter channels if required.

## Migrating Tenant Schemas

Patterns:
- Online migration: maintain idempotent function to iterate over all schemas and apply DDL.
- Versioning: store a per-tenant schema version table to track progress during rolling updates.
- Safety: wrap in transaction per tenant; retry on lock conflicts; schedule off-peak.

Example approach:
```sql
-- pseudo: iterate tenant schemas and apply DDL
DO $$
DECLARE s text;
BEGIN
  FOR s IN SELECT 'tenant_'||id::text FROM public.tenants LOOP
    EXECUTE format('ALTER TABLE %I.messages ADD COLUMN IF NOT EXISTS edited_at timestamptz', s);
  END LOOP;
END$$;
```

## Routing and Enforcement

- Gateway requires `X-Tenant-Id` header for authenticated routes and propagates it downstream.
- Auth-service validates that the `sub` has a membership for the `tenant_id`.
- Services must set `search_path` or schema qualifiers per request to target the tenant schema.

## Scaling and Sharding

- Start with single Postgres with sufficient resources.
- When tenants grow:
  - Option A (vertical): bigger instance + tuned autovacuum.
  - Option B (horizontal): shard tenants across databases (schema-per-DB), route based on tenant hash.
- Maintain a mapping table `tenant_storage(tenant_id, pg_cluster_id, db_name)` for routing.

## Backups and DR

- PITR for the entire cluster; optionally export per-tenant logical backups on schedule.
- Validate restores by performing per-tenant recovery drills.


