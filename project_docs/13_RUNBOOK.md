# 🛠️ Dharma Setu — Runbook

**Document Version**: 1.0.0  
**Date**: August 2026  
**Author**: Dharma Setu Engineering  
**Purpose**: Operations and incident response procedures

---

## 1. Routine Operations

### 1.1 Daily Checks

| # | Check | Command | Expected |
|---|---|---|---|
| 1 | Liveness | `curl https://dharmasetu.com/api/health` | `{"status":"healthy"}` |
| 2 | Readiness | `curl https://dharmasetu.com/api/ready` | `{"status":"ready"}` |
| 3 | Error rate | Check Pino logs for `level:50` (error) frequency | < 0.1% of requests |
| 4 | Database connections | Check PG pool stats | No exhaustion |
| 5 | Disk usage | `df -h` on server | < 80% usage |

### 1.2 Weekly Tasks

| Task | Command |
|---|---|
| Database backup verification | Verify latest backup is valid: `pg_restore --list backup.sql.gz` |
| Dependency audit | `npm audit` — review vulnerabilities |
| Log rotation | Ensure log files are rotated (logrotate config) |
| Database vacuum | `VACUUM ANALYZE;` in PostgreSQL |

### 1.3 Monthly Tasks

| Task | Description |
|---|---|
| Full backup test | Restore monthly backup to a test environment |
| Performance review | Check p95 latency trends |
| Security patches | Apply Node.js and dependency updates |
| Storage cleanup | Archive old activity_log and ai_activity_log records |

---

## 2. Incident Response Playbooks

### 2.1 INC-001: Application Not Responding

**Symptoms**: `/api/health` returns error or times out

```bash
# Step 1: Check if process is running
docker ps | grep dharma-setu
# or
ps aux | grep "node backend/index.js"

# Step 2: Check container/process logs
docker logs dharma-setu --tail 100
# Look for: OOM kills, uncaught exceptions, port conflicts

# Step 3: Restart the application
docker restart dharma-setu
# or
npm run start

# Step 4: Verify recovery
curl http://localhost:5000/api/health

# Step 5: If persistent, check system resources
free -m          # Memory
df -h            # Disk
top -bn1         # CPU/process

# Escalation: If OOM → increase container memory limit
# Escalation: If disk full → clean logs, expand volume
```

### 2.2 INC-002: Database Unavailable

**Symptoms**: `/api/ready` returns `{"status":"unavailable"}`

```bash
# Step 1: Check PostgreSQL status
systemctl status postgresql
# or
docker exec -it postgres pg_isready

# Step 2: Check connection from app
docker logs dharma-setu --tail 50 | grep -i "database\|pg\|connection"

# Step 3: Test direct connection
psql -U dharma_user -h localhost -d dharma_setu -c "SELECT 1;"

# Step 4: Check connection pool exhaustion
# If error: "too many connections"
# → Check PG_POOL_MAX setting
# → Kill idle connections:
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE state = 'idle' AND query_start < NOW() - INTERVAL '10 minutes';

# Step 5: Restart PostgreSQL if needed
systemctl restart postgresql

# Step 6: Apply migrations if schema is missing
npm run db:migrate

# Step 7: Verify
curl http://localhost:5000/api/ready
```

### 2.3 INC-003: High Error Rate (5xx)

**Symptoms**: Increased 500 responses in logs

```bash
# Step 1: Identify error pattern
docker logs dharma-setu --since 30m | grep '"level":50' | head -20

# Step 2: Common 500 causes:
# a) Unhandled promise rejection → Check service layer for missing try/catch
# b) Database query failure → Check INC-002
# c) AI API failure → Verify Gemini/Groq API keys and quota

# Step 3: Check AI API status
curl -s "https://generativelanguage.googleapis.com/v1beta/models?key=$GEMINI_API_KEY" | head -5

# Step 4: If AI-related, the Groq fallback should auto-activate
# Check ai_activity_log for error counts:
psql -c "SELECT model, COUNT(*) FROM ai_activity_log WHERE success=0 GROUP BY model;"

# Step 5: Rolling restart if code issue
docker restart dharma-setu
```

### 2.4 INC-004: Authentication Failures

**Symptoms**: Users cannot login; JWT errors in logs

```bash
# Step 1: Verify JWT_SECRET is set
docker exec dharma-setu printenv JWT_SECRET | wc -c
# Should return > 10 characters

# Step 2: Check token-related errors
docker logs dharma-setu --since 1h | grep -i "jwt\|token\|auth"

# Step 3: If secrets changed → all existing tokens are invalidated
# Users must re-login. This is expected behavior.

# Step 4: For Google OAuth issues
# Verify GOOGLE_CLIENT_ID is correct
# Check Google Cloud Console for OAuth consent screen status

# Step 5: If rate limited
# Check auth rate limiter: 10 req/15min
# Temporarily increase or reset:
# → Restart app to reset in-memory rate counters
docker restart dharma-setu
```

### 2.5 INC-005: High Latency

**Symptoms**: API responses > 2 seconds

```bash
# Step 1: Identify slow endpoints
docker logs dharma-setu --since 1h | grep "API request" | sort by duration

# Step 2: Check database query performance
psql -c "SELECT query, mean_time, calls FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;"

# Step 3: Check system resources
top -bn1 | head -20
iostat -x 1 3   # Disk I/O

# Step 4: Common fixes:
# a) High CPU → Check for infinite loops, heavy computation
# b) High I/O → Check database queries, add missing indexes
# c) Memory pressure → Increase container memory, check for leaks
# d) Connection pool exhaustion → Increase PG_POOL_MAX

# Step 5: If AI endpoints are slow
# AI responses depend on Gemini/Groq latency
# Consider: caching frequent queries, response streaming
```

### 2.6 INC-006: Rate Limiting Issues

**Symptoms**: Legitimate users getting 429 errors

```bash
# Step 1: Check current limits
# Global: 200 req/15min (production)
# Auth: 10 req/15min

# Step 2: Identify who is being rate limited
docker logs dharma-setu | grep "429\|Too many" | tail -20

# Step 3: Temporary relief options:
# a) Restart app → resets in-memory rate counters
# b) Increase limit in code (backend/index.js line 94)
# c) Whitelist internal IPs in rate limiter config

# Step 4: If caused by bots/abuse
# Check IP patterns in logs
# Consider adding IP-based blocking at reverse proxy level
```

---

## 3. Graceful Shutdown Procedure

The application handles graceful shutdown via SIGTERM/SIGINT:

```bash
# Send graceful shutdown signal
kill -TERM $(pgrep -f "node backend/index.js")
# or
docker stop dharma-setu

# What happens:
# 1. Server stops accepting new connections
# 2. Existing requests complete (up to 10s timeout)
# 3. Database connections are closed
# 4. Process exits with code 0

# Force shutdown (if graceful fails after 10s)
kill -9 $(pgrep -f "node backend/index.js")
```

---

## 4. Database Operations

### 4.1 Backup

```bash
# Full backup
pg_dump -U dharma_user -h localhost dharma_setu | gzip > /backups/dharma_$(date +%Y%m%d_%H%M).sql.gz

# Verify backup
gunzip -c /backups/dharma_*.sql.gz | psql -U dharma_user -d dharma_test
```

### 4.2 Restore

```bash
# 1. Stop the application
docker stop dharma-setu

# 2. Restore database
gunzip -c /backups/dharma_20260805.sql.gz | psql -U dharma_user -d dharma_setu

# 3. Apply any missing migrations
npm run db:migrate

# 4. Restart application
docker start dharma-setu

# 5. Verify
curl http://localhost:5000/api/ready
```

### 4.3 Schema Reset (DESTRUCTIVE)

```bash
# WARNING: Drops ALL data
npm run db:reset    # Drops public schema, re-applies schema.sql
npm run db:seed     # Re-import baseline data from JSON
```

### 4.4 Useful Database Queries

```sql
-- Active user count (last 7 days)
SELECT COUNT(DISTINCT user_id) FROM bookings WHERE created_at > datetime('now', '-7 days');

-- Booking volume by type
SELECT type, COUNT(*), SUM(cost) FROM bookings GROUP BY type;

-- Top 10 most booked temples
SELECT item_name, COUNT(*) as bookings FROM bookings WHERE type='darshan' GROUP BY item_name ORDER BY bookings DESC LIMIT 10;

-- Sankalpa pipeline status
SELECT status, COUNT(*) FROM sankalpas GROUP BY status;

-- Database size
SELECT pg_size_pretty(pg_database_size('dharma_setu'));

-- Table sizes
SELECT tablename, pg_size_pretty(pg_total_relation_size(tablename::text)) 
FROM pg_tables WHERE schemaname='public' ORDER BY pg_total_relation_size(tablename::text) DESC;
```

---

## 5. Log Analysis

### 5.1 Pino Log Format

```json
{"level":30,"time":1722835200000,"msg":"API request","method":"GET","path":"/api/temples"}
```

### 5.2 Useful Log Queries

```bash
# All errors in last hour
docker logs dharma-setu --since 1h 2>&1 | grep '"level":50'

# All auth failures
docker logs dharma-setu --since 1h 2>&1 | grep '"level":40' | grep -i auth

# Request count by endpoint
docker logs dharma-setu --since 1h 2>&1 | grep "API request" | grep -oP '"path":"[^"]*"' | sort | uniq -c | sort -rn

# Slow requests (manual — filter by response time if logged)
docker logs dharma-setu --since 1h 2>&1 | grep "Server error"
```

---

## 6. Escalation Matrix

| Severity | Response Time | Escalation |
|---|---|---|
| **P0 — Critical** (site down, data loss) | 15 minutes | On-call engineer → Engineering lead |
| **P1 — High** (feature broken, high error rate) | 1 hour | On-call engineer |
| **P2 — Medium** (degraded performance, minor feature issue) | 4 hours | Engineering team |
| **P3 — Low** (cosmetic, minor bug) | Next business day | Engineering backlog |

---

## 7. Contact Information

| Role | Contact |
|---|---|
| On-Call Engineer | [On-call rotation schedule] |
| Engineering Lead | [Contact details] |
| Database Admin | [Contact details] |
| Cloud/Infra | [Cloud provider support] |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
\