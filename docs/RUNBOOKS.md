# Runbooks

## On-call Quick Checks

- Check gateway health: `GET /actuator/health` on 8080
- Check service health: `GET /actuator/health` on 8081/8082/8083
- Check Redis connectivity: use `redis-cli PING`
- Check Postgres: connect and verify `public.tenants` exists
- Check MinIO: `mc admin info` or web console

## Common Failures

- Redis down: Chat fan-out degraded. Messages may queue in memory. Alert on `redis_commands_latency` and WS broadcast lag. Action: restore Redis, restart chat instances if needed.
- Tenant header missing: 400/401 at gateway. Verify client sets `X-Tenant-Id` and user membership.
- Schema missing: 500/404 on tenant resources. Run provisioning function from auth-service or re-run Flyway.
- JWT invalid/expired: 401. Re-authenticate; verify clock skew and signing keys.

## Playbooks

### Tenant Provisioning Failure
1. Inspect auth logs for migration errors
2. Manually run provisioning SQL for the tenant
3. Re-try API call `POST /auth/tenants`

### File Upload Failures
1. Verify presign response and MinIO access
2. Check allowed content types and size limits
3. If AV enabled, check ClamAV status and logs


