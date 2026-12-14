# 🚀 Dharma Setu — Deployment Guide

**Document Version**: 1.0.0  
**Date**: August 2026  
**Author**: Dharma Setu Engineering

---

## 1. Environments

| Environment | Purpose | `NODE_ENV` | Database |
|---|---|---|---|
| **Development** | Local development | `development` | JSON files (auto) |
| **Staging** | Pre-production testing | `staging` | PostgreSQL |
| **Production** | Live traffic | `production` | PostgreSQL (managed) |

---

## 2. Prerequisites

- **Node.js** ≥ 20.0.0
- **PostgreSQL** 14+ (production/staging)
- **Docker** (optional, for containerized deployment)
- **API Keys**: Gemini API key (required), Groq API key (optional)

---

## 3. Environment Configuration

### 3.1 Required Variables

| Variable | Required | Description | Example |
|---|---|---|---|
| `NODE_ENV` | Yes | Environment mode | `production` |
| `PORT` | No | Server port (default: 5000) | `5000` |
| `DATABASE_URL` | Production | PostgreSQL connection string | `postgresql://user:pass@host:5432/dharmasetu` |
| `JWT_SECRET` | Yes | Access token signing secret | 64-byte hex string |
| `JWT_REFRESH_SECRET` | Yes | Refresh token signing secret | 64-byte hex string |
| `GEMINI_API_KEY` | Yes | Google Gemini API key | `AIza...` |
| `GROQ_API_KEY` | No | Groq fallback API key | `gsk_...` |
| `FRONTEND_URL` | Production | CORS allowed origin | `https://dharmasetu.com` |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID | `...apps.googleusercontent.com` |

### 3.2 Optional Database Tuning

| Variable | Default | Description |
|---|---|---|
| `PG_POOL_MAX` | 20 | Maximum PostgreSQL connection pool size |
| `PG_CONNECT_TIMEOUT_MS` | 5000 | Connection timeout |
| `PG_IDLE_TIMEOUT_MS` | 30000 | Idle connection timeout |
| `PG_SSL` | false | Enable SSL for database connection |

### 3.3 Generate Secrets

```bash
# Generate JWT_SECRET
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Generate JWT_REFRESH_SECRET
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## 4. Local Development Setup

```bash
# 1. Clone repository
git clone https://github.com/your-org/dharma-setu.git
cd dharma-setu

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your API keys

# 4. Start fullstack development
npm run dev:fullstack
# Frontend: http://localhost:5173
# Backend:  http://localhost:5000
```

---

## 5. Database Setup (Production)

### 5.1 PostgreSQL Setup

```bash
# 1. Set DATABASE_URL in .env
echo "DATABASE_URL=postgresql://dharma_user:strong_password@localhost:5432/dharma_setu" >> .env

# 2. Create database
psql -U postgres -c "CREATE DATABASE dharma_setu;"
psql -U postgres -c "CREATE USER dharma_user WITH PASSWORD 'strong_password';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE dharma_setu TO dharma_user;"

# 3. Apply schema (idempotent — safe to re-run)
npm run db:migrate

# 4. Import baseline data from JSON files
npm run db:seed

# 5. Verify database health
curl http://localhost:5000/api/ready
# Should return: {"status": "ready", "database": {"healthy": true}}
```

### 5.2 Database Reset (Caution)

```bash
# WARNING: Drops all tables and recreates from scratch
npm run db:reset
```

---

## 6. Production Build

### 6.1 Manual Build

```bash
# 1. Build frontend (Vite production bundle)
npm run build

# 2. Start production server
npm run start
# Serves: API on PORT, static frontend from dist/
```

### 6.2 Docker Build

```bash
# Build image
docker build -t dharma-setu:latest .

# Run container
docker run -d \
    --name dharma-setu \
    --env-file .env \
    -p 5000:5000 \
    dharma-setu:latest

# Verify
curl http://localhost:5000/api/health
curl http://localhost:5000/api/ready
```

### 6.3 Docker Compose (with PostgreSQL)

```yaml
# docker-compose.yml
version: '3.8'
services:
    app:
        build: .
        ports:
            - "5000:5000"
        environment:
            - NODE_ENV=production
            - DATABASE_URL=postgresql://dharma:secret@db:5432/dharmasetu
            - JWT_SECRET=${JWT_SECRET}
            - JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
            - GEMINI_API_KEY=${GEMINI_API_KEY}
            - FRONTEND_URL=https://dharmasetu.com
        depends_on:
            db:
                condition: service_healthy
    
    db:
        image: postgres:16-alpine
        environment:
            POSTGRES_DB: dharmasetu
            POSTGRES_USER: dharma
            POSTGRES_PASSWORD: secret
        volumes:
            - pgdata:/var/lib/postgresql/data
        healthcheck:
            test: ["CMD-SHELL", "pg_isready -U dharma"]
            interval: 10s
            timeout: 5s
            retries: 5

volumes:
    pgdata:
```

---

## 7. Deployment Checklist

### 7.1 Pre-Deployment

- [ ] All environment variables set in `.env` or host config
- [ ] `JWT_SECRET` and `JWT_REFRESH_SECRET` are unique, strong, 64+ bytes
- [ ] `DATABASE_URL` points to production PostgreSQL instance
- [ ] `GEMINI_API_KEY` has sufficient quota
- [ ] `FRONTEND_URL` matches the production domain
- [ ] `npm run ci:check` passes (typecheck + build + test)
- [ ] Database migrations applied: `npm run db:migrate`
- [ ] Database seeded (if fresh deployment): `npm run db:seed`
- [ ] SSL/TLS certificate configured on reverse proxy

### 7.2 Post-Deployment

- [ ] `GET /api/health` returns `{"status": "healthy"}`
- [ ] `GET /api/ready` returns `{"status": "ready"}`
- [ ] Frontend loads correctly (check browser console for errors)
- [ ] Login/registration flow works
- [ ] AI Guru responds to queries
- [ ] Temple data loads correctly
- [ ] Multi-language switching works (EN → HI → TE)

---

## 8. Reverse Proxy (Nginx)

```nginx
server {
    listen 443 ssl http2;
    server_name dharmasetu.com;

    ssl_certificate /etc/ssl/certs/dharmasetu.crt;
    ssl_certificate_key /etc/ssl/private/dharmasetu.key;

    # Security headers (supplementing Helmet)
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket support (for future real-time features)
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    # Static asset caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {
        proxy_pass http://127.0.0.1:5000;
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}

# HTTP → HTTPS redirect
server {
    listen 80;
    server_name dharmasetu.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 9. Monitoring & Health Checks

### 9.1 Health Endpoints

| Endpoint | Purpose | Use For |
|---|---|---|
| `GET /api/health` | Liveness — is the process running? | Container orchestrator liveness probe |
| `GET /api/ready` | Readiness — is the database connected? | Load balancer health check |

### 9.2 Docker Healthcheck

Built into the Dockerfile:
```dockerfile
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:5000/api/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
```

### 9.3 Logging

All logs output via **Pino** in structured JSON format:

```json
{"level":30,"time":1722835200000,"msg":"API request","method":"GET","path":"/api/temples"}
{"level":50,"time":1722835201000,"msg":"Server error","err":"Connection refused","stack":"..."}
```

Log levels: `trace(10)`, `debug(20)`, `info(30)`, `warn(40)`, `error(50)`, `fatal(60)`

---

## 10. Backup & Recovery

### 10.1 PostgreSQL Backup

```bash
# Full database backup
pg_dump -U dharma_user -h localhost dharma_setu > backup_$(date +%Y%m%d).sql

# Compressed backup
pg_dump -U dharma_user -h localhost dharma_setu | gzip > backup_$(date +%Y%m%d).sql.gz
```

### 10.2 Restore

```bash
# Restore from backup
psql -U dharma_user -h localhost dharma_setu < backup_20260805.sql

# After restore, apply any missing migrations
npm run db:migrate
```

### 10.3 Backup Schedule

| Frequency | Type | Retention |
|---|---|---|
| **Daily** | Incremental | 7 days |
| **Weekly** | Full dump | 4 weeks |
| **Monthly** | Full dump (archived) | 12 months |

---

## 11. Scaling Strategy

### 11.1 Horizontal Scaling

The backend is **stateless** (no server-side sessions). Scale by adding more containers:

```bash
# Scale Docker containers
docker-compose up --scale app=3
```

### 11.2 Database Scaling

- **Read replicas**: Route read queries to replicas for temple/pooja/yatra data
- **Connection pooling**: PgBouncer in front of PostgreSQL
- **Partitioning**: Partition `bookings` and `activity_log` by date

---

## 12. Document Cross-References

| Document | Relevance |
|---|---|
| [DEPLOYMENT.md](../DEPLOYMENT.md) | Original deployment notes |
| [13_RUNBOOK.md](./13_RUNBOOK.md) | Operations playbook |
| [10_THREAT_MODEL.md](./10_THREAT_MODEL.md) | Security considerations |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*


### Satsang database update

Apply `backend/migrations/004_satsang_message_metadata.sql` to PostgreSQL before starting this Satsang version. It adds storage for replies and reactions. Existing community records are preserved. Fresh installs no longer seed demo rooms, messages, or posts.
