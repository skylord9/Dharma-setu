# Dharma Setu Deployment Guide

## Environments
- `APP_ENV=development` for local iteration.
- `APP_ENV=staging` for pre-production validation.
- `APP_ENV=production` for live traffic.

## Required Variables
- `DATABASE_URL` PostgreSQL connection string.
- `JWT_SECRET` strong random secret.
- `FRONTEND_URL` allowed origin for CORS.
- Optional pool tuning: `PG_POOL_MAX`, `PG_CONNECT_TIMEOUT_MS`, `PG_IDLE_TIMEOUT_MS`, `PG_SSL`.

## Database Rollout
1. Run migrations: `npm run db:migrate`
2. Import JSON baseline once: `npm run db:seed`
3. Verify readiness endpoint: `GET /api/readiness` must return `ready`.

## Build and Start
1. Build frontend: `npm run build`
2. Start backend: `npm run start`
3. Run health checks:
   - `GET /api/health`
   - `GET /api/readiness`

## Docker
- Build image: `docker build -t dharma-setu:latest .`
- Run container:
  - `docker run -p 5000:5000 --env-file .env dharma-setu:latest`

## Backup and Restore
- Backup PostgreSQL with `pg_dump`.
- Restore with `psql` or `pg_restore`.
- Always run `npm run db:migrate` after restore to apply missing migrations.

## Production Infrastructure Hardening

For production rollouts (`APP_ENV=production`), adhere to the following network and system configuration standards:

1. **Network Topology & Subnet Isolation**:
   - Ensure the PostgreSQL database is deployed strictly within isolated private subnets with **no ingress route** from the public internet gateway.
   - Restrict database Security Group rules to accept connections only from the `sg-app` (Express API cluster) security group on port 5432.
2. **Secrets & Configurations**:
   - Do not store production secrets in plaintext `.env` files. Retrieve database passwords and JWT secrets dynamically from AWS Secrets Manager using IAM role delegation (IRSA).
3. **Admin and Operator Connections**:
   - Disallow direct SSH (port 22) connections to app or database servers.
   - Use AWS Systems Manager (SSM) Session Manager for command line diagnostics, or connect through a Client VPN configured with MFA/Okta SAML integration.
4. **WAF & Rate Limiting**:
   - Enable Edge WAF rules (OWASP Core Rule Set) to filter malicious injection attempts and volumetric threats prior to reaching the origin load balancers.
   - For detailed specification, refer to the [Infrastructure Security Specification](file:///c:/Users/R%20venkat%20sai/Downloads/dharma-setu/project_docs/21_INFRASTRUCTURE_SECURITY.md).
