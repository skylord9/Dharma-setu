# 🔧 Dharma Setu — Maintenance Plan

**Document Version**: 1.0.0  
**Date**: August 2026  
**Author**: Dharma Setu Engineering  
**Purpose**: Ongoing support, patching, monitoring, and versioning

---

## 1. Overview

This maintenance plan defines the ongoing support procedures, update schedules, monitoring strategy, and operational practices for keeping Dharma Setu healthy, secure, and performant in production.

---

## 2. Maintenance Categories

### 2.1 Corrective Maintenance
Fixing defects and bugs discovered in production.

| Priority | Response SLA | Resolution SLA | Examples |
|---|---|---|---|
| **P0 — Critical** | 15 min | 4 hours | Site down, data loss, security breach |
| **P1 — High** | 1 hour | 24 hours | Feature broken, booking failures, auth issues |
| **P2 — Medium** | 4 hours | 1 week | UI glitches, performance degradation |
| **P3 — Low** | Next sprint | 2 weeks | Cosmetic issues, minor text errors |

### 2.2 Preventive Maintenance
Proactive measures to prevent issues.

| Activity | Frequency | Description |
|---|---|---|
| Dependency audit | Weekly | `npm audit` — check for known vulnerabilities |
| Database vacuum | Weekly | `VACUUM ANALYZE` on PostgreSQL |
| Log review | Daily | Check error rates and anomalies |
| Backup verification | Monthly | Test restore from latest backup |
| SSL certificate renewal | Before expiry | Renew TLS certificates |
| Node.js updates | Quarterly | Update to latest LTS version |

### 2.3 Adaptive Maintenance
Changes to adapt to new requirements or environment changes.

| Trigger | Action |
|---|---|
| New AI model release (Gemini) | Update `@google/genai` SDK, test integration |
| Node.js LTS change | Upgrade runtime, test compatibility |
| PostgreSQL major version | Plan upgrade, test schema compatibility |
| Browser deprecation | Update supported browser matrix |
| API partner changes | Update integration code |

### 2.4 Perfective Maintenance
Improvements to performance, usability, and code quality.

| Area | Activities |
|---|---|
| Performance | Query optimization, bundle size reduction, caching improvements |
| Code quality | Refactoring, technical debt reduction, test coverage expansion |
| UX improvements | Accessibility enhancements, animation refinements |
| Feature enhancements | New features per product roadmap |

---

## 3. Dependency Management

### 3.1 Dependency Update Strategy

```
┌──────────────────────────────────────────────────┐
│              Dependency Update Flow                │
├──────────┬──────────┬──────────┬─────────────────┤
│  Weekly   │ Monthly  │Quarterly │   As Needed     │
│           │          │          │                  │
│ npm audit │ Minor    │ Major    │ Security         │
│ Patch     │ version  │ version  │ patches          │
│ bumps     │ updates  │ upgrades │ (immediate)      │
└──────────┴──────────┴──────────┴─────────────────┘
```

### 3.2 Critical Dependencies

| Package | Current | Update Strategy | Risk |
|---|---|---|---|
| `react` | 19.x | Minor updates monthly | Low (stable) |
| `express` | 5.x | Patch updates weekly | Low |
| `pg` | 8.x | Patch updates weekly | Low |
| `@google/genai` | 0.14.x | Track releases, test before update | Medium (API changes) |
| `groq-sdk` | 0.37.x | Track releases, test before update | Medium |
| `jsonwebtoken` | 9.x | Patch updates immediately (security-critical) | High |
| `bcryptjs` | 3.x | Patch updates immediately (security-critical) | High |
| `helmet` | 8.x | Minor updates monthly | Low |
| `tailwindcss` | 4.x | Minor updates monthly | Low |
| `vite` | 6.x | Minor updates monthly | Low |
| `typescript` | 5.8.x | Minor updates quarterly | Low |

### 3.3 Update Procedure

```bash
# 1. Check for updates
npm outdated

# 2. Run security audit
npm audit

# 3. Update patch versions
npm update

# 4. For minor/major updates
npm install package@latest

# 5. Run full CI check
npm run ci:check

# 6. Test in staging
npm run dev:fullstack  # Manual testing

# 7. Deploy to production
```

---

## 4. Database Maintenance

### 4.1 Routine Tasks

| Task | Frequency | Command |
|---|---|---|
| **VACUUM ANALYZE** | Weekly | `psql -c "VACUUM ANALYZE;"` |
| **Reindex** | Monthly | `psql -c "REINDEX DATABASE dharma_setu;"` |
| **Connection check** | Daily | `curl /api/ready` |
| **Table sizes** | Monthly | See query below |
| **Dead tuple check** | Weekly | See query below |

```sql
-- Table size monitoring
SELECT 
    tablename,
    pg_size_pretty(pg_total_relation_size(tablename::text)) as total_size,
    pg_size_pretty(pg_relation_size(tablename::text)) as data_size
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY pg_total_relation_size(tablename::text) DESC;

-- Dead tuple check (bloat indicator)
SELECT 
    relname,
    n_dead_tup,
    n_live_tup,
    ROUND(n_dead_tup::numeric / GREATEST(n_live_tup, 1) * 100, 2) as dead_ratio
FROM pg_stat_user_tables
WHERE n_dead_tup > 1000
ORDER BY n_dead_tup DESC;
```

### 4.2 Data Archival

Growing tables that need periodic archival:

| Table | Growth Rate | Archive Strategy |
|---|---|---|
| `activity_log` | High | Archive records older than 90 days |
| `ai_activity_log` | High | Archive records older than 30 days |
| `satsang_messages` | Medium | Archive records older than 180 days |
| `bookings` | Medium | Keep all (business data) |
| `sankalpas` | Low-Medium | Keep all (legal/compliance) |

```sql
-- Archive old activity logs
INSERT INTO activity_log_archive SELECT * FROM activity_log WHERE created_at < datetime('now', '-90 days');
DELETE FROM activity_log WHERE created_at < datetime('now', '-90 days');
```

### 4.3 Backup Schedule

| Frequency | Type | Retention | Storage |
|---|---|---|---|
| Every 6 hours | WAL/incremental | 24 hours | Same region |
| Daily (2 AM) | Full pg_dump | 7 days | Cross-region |
| Weekly (Sunday) | Full pg_dump | 4 weeks | Cross-region |
| Monthly (1st) | Full pg_dump | 12 months | Archive storage |

---

## 5. Content Management

### 5.1 Content Update Procedures

| Content Type | Update Method | Frequency |
|---|---|---|
| **Temple data** | Admin Dashboard → Temples tab | As needed |
| **Pooja catalog** | Admin Dashboard → Poojas tab | Monthly review |
| **Event calendar** | Admin Dashboard → Events tab | Monthly |
| **Festival calendar** | Admin Dashboard → Festivals tab | Annually |
| **Book/Scripture content** | Admin Dashboard → Books tab | As new texts are digitized |
| **Product catalog** | Admin Dashboard → Products tab | As needed |
| **Translation files** | Manual JSON edit → deploy | Per sprint |

### 5.2 Content Quality Checks

| Check | Frequency | Process |
|---|---|---|
| Temple data accuracy | Monthly | Cross-reference with official sources |
| Broken image links | Weekly | Automated link checker |
| Translation completeness | Per release | Compare EN keys vs HI/TE keys |
| Sanskrit text accuracy | Quarterly | Expert review |

---

## 6. Monitoring Strategy

### 6.1 Key Metrics

| Metric | Target | Alert Threshold |
|---|---|---|
| **Uptime** | 99.5% | < 99% |
| **API p95 latency** | < 500ms | > 2s |
| **Error rate (5xx)** | < 0.1% | > 1% |
| **Database connections** | < 80% pool | > 90% pool |
| **Disk usage** | < 80% | > 90% |
| **Memory usage** | < 80% | > 90% |
| **AI API success rate** | > 95% | < 90% |

### 6.2 Health Check Monitoring

```bash
# Cron job for health monitoring (every 5 minutes)
*/5 * * * * curl -sf https://dharmasetu.com/api/ready || alert "Dharma Setu readiness check failed"
```

### 6.3 Log-Based Alerts

| Alert | Condition | Action |
|---|---|---|
| High error rate | > 10 errors in 5 minutes | Page on-call engineer |
| Auth failures spike | > 50 failed logins in 15 minutes | Investigate potential attack |
| Database connection failure | Any readiness check failure | Immediate investigation |
| AI API quota nearing | > 80% of daily quota used | Alert engineering team |

---

## 7. Security Maintenance

### 7.1 Security Update Schedule

| Activity | Frequency |
|---|---|
| `npm audit` scan | Weekly (automated in CI) |
| Critical security patches | Immediate (within 24 hours) |
| Penetration testing | Annual |
| JWT secret rotation | Semi-annual |
| SSL certificate renewal | Before expiry (auto-renew recommended) |
| OWASP Top 10 review | Annual |

### 7.2 Incident Response

See [13_RUNBOOK.md](./13_RUNBOOK.md) for detailed incident playbooks.

---

## 8. Versioning Policy

### 8.1 Semantic Versioning

```
MAJOR.MINOR.PATCH
  │      │     │
  │      │     └── Bug fixes, security patches
  │      └──────── New features, non-breaking changes
  └─────────────── Breaking changes, major rewrites
```

### 8.2 Release Process

```
Development → Feature Branch → Pull Request → Code Review
    → Merge to Main → CI/CD Pipeline
    → Staging Deployment → QA Testing
    → Production Deployment → Post-Deploy Verification
```

### 8.3 Release Cadence

| Release Type | Cadence | Description |
|---|---|---|
| **Patch** (x.x.X) | As needed | Bug fixes, security patches |
| **Minor** (x.X.0) | Bi-weekly sprint | New features, improvements |
| **Major** (X.0.0) | Quarterly | Breaking changes, major features |

### 8.4 Changelog

Maintain a `CHANGELOG.md` at the project root with:
```markdown
## [1.1.0] - 2026-09-01
### Added
- Payment gateway integration
- Push notifications

### Fixed
- Booking cancellation race condition
- Telugu translation missing keys

### Security
- Updated jsonwebtoken to 9.1.0
```

---

## 9. Capacity Planning

### 9.1 Growth Projections

| Metric | Current | 6 Months | 12 Months |
|---|---|---|---|
| Users | 10K | 100K | 500K |
| Bookings/day | 100 | 2,000 | 10,000 |
| Database size | 500MB | 5GB | 25GB |
| API requests/day | 50K | 500K | 2.5M |
| AI API calls/day | 1K | 10K | 50K |

### 9.2 Scaling Triggers

| Metric | Threshold | Action |
|---|---|---|
| CPU > 80% sustained | 5 min avg | Add application containers |
| DB connections > 80% pool | Alert | Increase PG_POOL_MAX or add read replicas |
| Database size > 80% disk | Alert | Expand storage volume |
| API latency p95 > 1s | Alert | Investigate bottlenecks, optimize queries |
| AI API quota > 80% | Alert | Upgrade API tier or implement caching |

---

## 10. Documentation Maintenance

| Document | Review Frequency | Owner |
|---|---|---|
| README.md | Per release | Engineering |
| API Specification | Per API change | Backend team |
| Deployment Guide | Per infrastructure change | DevOps |
| Runbook | Quarterly | Operations |
| User Manual | Per major feature release | Product |
| This Maintenance Plan | Semi-annually | Engineering Lead |

---

## 11. Document Cross-References

| Document | Relevance |
|---|---|
| [12_DEPLOYMENT_GUIDE.md](./12_DEPLOYMENT_GUIDE.md) | Deployment procedures |
| [13_RUNBOOK.md](./13_RUNBOOK.md) | Incident response |
| [10_THREAT_MODEL.md](./10_THREAT_MODEL.md) | Security considerations |
| [11_TEST_PLAN.md](./11_TEST_PLAN.md) | QA procedures |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
