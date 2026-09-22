# 🔒 Dharma Setu — Threat Model

**Document Version**: 1.0.0  
**Date**: August 2026  
**Methodology**: STRIDE + OWASP Top 10  
**Author**: Dharma Setu Engineering

---

## 1. Overview

This threat model identifies security risks, attack vectors, and mitigations for the Dharma Setu platform using the **STRIDE** framework (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) mapped to **OWASP Top 10 (2021)**.

---

## 2. System Trust Boundaries

```mermaid
graph TB
    subgraph Untrusted["UNTRUSTED ZONE"]
        Browser["User Browser"]
        Attacker["Malicious Actor / Botnet"]
    end

    subgraph EdgeZone["TRUST BOUNDARY 1 — Edge Perimeter"]
        WAF["Edge WAF (OWASP rules)"]
        DDoS["DDoS Scrubbing / Shield"]
    end

    subgraph PublicSubnet["TRUST BOUNDARY 2 — Public Subnet"]
        ALB["Application Load Balancer"]
        VPN["Client VPN Gateway"]
    end

    subgraph AppSubnet["TRUST BOUNDARY 3 — Private App Subnet"]
        ExpressApp["Express API Containers"]
        HIDS["Falco syscall HIDS"]
    end

    subgraph DataSubnet["TRUST BOUNDARY 4 — Isolated Data Subnet"]
        PostgreSQL["RDS PostgreSQL (No Internet Routing)"]
    end

    Browser -->|HTTPS| DDoS
    Attacker -->|Volumetric Attack| DDoS
    DDoS --> WAF
    WAF -->|Proxied Traffic| ALB
    VPN -->|Secure Admin Session| ExpressApp
    ALB -->|Target Port 5000 (sg-alb)| ExpressApp
    ExpressApp -->|Port 5432 (sg-app -> sg-db)| PostgreSQL
```

---

## 3. STRIDE Threat Analysis

### 3.1 Spoofing (Identity)

| # | Threat | Risk | Mitigation | Status |
|---|---|---|---|---|
| S-1 | **Credential stuffing** — Automated login attempts with leaked password lists | High | Auth rate limiting: 10 req/15min with `skipSuccessfulRequests: true` | ✅ Implemented |
| S-2 | **JWT token theft** — XSS steals token from localStorage | High | DOMPurify sanitization; Helmet CSP headers; HttpOnly cookies recommended for refresh tokens | ⚠️ Partial (tokens in localStorage) |
| S-3 | **Google OAuth token replay** — Reusing expired Google credentials | Medium | Server-side verification via `google-auth-library` with `verifyIdToken()` | ✅ Implemented |
| S-4 | **Session hijacking** — Man-in-the-middle on HTTP | High | HTTPS enforcement with 301 redirect in production; HSTS header (31536000s) | ✅ Implemented |
| S-5 | **Impersonating admin** — Crafting JWT with admin role | Critical | JWT signed with `JWT_SECRET`; role verified from database, not token payload | ✅ Implemented |
| S-6 | **Internal container spoofing** — Compromised microservice impersonates client | High | Mutual TLS (mTLS) client cert validation at app mesh layer | ✅ Designed (Zero Trust) |

### 3.2 Tampering (Data Integrity)

| # | Threat | Risk | Mitigation | Status |
|---|---|---|---|---|
| T-1 | **SQL injection** — Malicious SQL in user inputs | Critical | Parameterized queries in pgDriver; Joi schema validation on all inputs | ✅ Implemented |
| T-2 | **XSS via community posts** — Script injection in post captions/comments | High | DOMPurify on frontend; sanitize middleware on backend; `react-markdown` for rendering | ✅ Implemented |
| T-3 | **Request body manipulation** — Modified prices/costs in booking requests | Medium | Server-side cost calculation in booking service; client cost is display-only | ✅ Implemented |
| T-4 | **JWT tampering** — Modified JWT payload | Critical | HMAC-SHA256 signature verification; token rejected if signature mismatch | ✅ Implemented |
| T-5 | **Sankalpa proof forgery** — Fake proof video URLs | Medium | Proof-of-Sankalpa™ spatial + temporal + certificate verification | ✅ Implemented |
| T-6 | **Direct DB database tampering** — Bypassing Express app to alter records | Critical | DB placed in Isolated Subnet; Security Group restricted to `sg-app` ingress only | ✅ Implemented |

### 3.3 Repudiation

| # | Threat | Risk | Mitigation | Status |
|---|---|---|---|---|
| R-1 | **Denying bookings** — User denies they made a booking | Medium | Activity log with user_id, timestamp, and action type | ✅ Implemented |
| R-2 | **Admin action denial** — Admin denies content changes | Medium | `activity_log` table records all admin actions with user details | ✅ Implemented |
| R-3 | **AI activity denial** — Disputing AI-generated content | Low | `ai_activity_log` table records all AI requests with model, duration, sizes | ✅ Implemented |

### 3.4 Information Disclosure

| # | Threat | Risk | Mitigation | Status |
|---|---|---|---|---|
| I-1 | **Sensitive data in error responses** — Stack traces in production | High | Global error handler sanitizes 500 errors in production: generic message only | ✅ Implemented |
| I-2 | **User enumeration** — Registration reveals if email exists | Medium | Error message says "Email already registered" — allows enumeration | ⚠️ Accepted Risk |
| I-3 | **Static file traversal** — Accessing restricted JSON data files | High | Allow-list (`publicFiles`) blocks non-whitelisted files with 403 | ✅ Implemented |
| I-4 | **Password exposure** — Passwords returned in API responses | Critical | Password field excluded from all user query responses | ✅ Implemented |
| I-5 | **PII in logs** — Logging user passwords or tokens | Medium | Pino logger; only path, method, status logged; body never logged | ✅ Implemented |
| I-6 | **Env secrets committed** — `.env` in version control | Critical | `.gitignore` excludes `.env`; `.env.example` with placeholder values | ✅ Implemented |
| I-7 | **Sniffing DB credentials** — Sniffing DB connection string in transit | High | AWS Secrets Manager integration with 300s IAM caching; TLS-encrypted DB transport | ✅ Implemented |

### 3.5 Denial of Service

| # | Threat | Risk | Mitigation | Status |
|---|---|---|---|---|
| D-1 | **API flooding** — Excessive request volume | High | express-rate-limit: 200 req/15min per IP (production) | ✅ Implemented |
| D-2 | **Large payload attack** — Oversized JSON body | Medium | `express.json({ limit: '1mb' })` body size limit | ✅ Implemented |
| D-3 | **Slow POST attack** — Slowloris-style attacks | Medium | Reverse proxy timeout configuration (Nginx); Node default timeouts | ⚠️ Proxy-dependent |
| D-4 | **Auth brute force** — Millions of login attempts | High | Dedicated auth limiter: 10 req/15min, stricter than global | ✅ Implemented |
| D-5 | **AI API abuse** — Excessive AI calls draining quota | Medium | Rate limiting on `/api/ai` routes; AI activity logging | ✅ Implemented |
| D-6 | **Volumetric DDoS flood** — Layer 3/4 SYN floods overloading host | Critical | Edge scrubbing (Cloudflare Anycast/AWS Shield) and auto-scaling ALBs | ✅ Implemented |

### 3.6 Elevation of Privilege

| # | Threat | Risk | Mitigation | Status |
|---|---|---|---|---|
| E-1 | **Role escalation** — User changing own role to admin | Critical | Role changes only via admin endpoint with `authorize('admin')` | ✅ Implemented |
| E-2 | **IDOR — Accessing other users' data** — Modifying user ID in requests | High | `authenticate()` middleware extracts user from JWT; services use `req.user.id` | ✅ Implemented |
| E-3 | **Cross-user booking cancellation** — Cancelling another user's booking | Medium | Cancel endpoint verifies `booking.userId === req.user.id` | ✅ Implemented |
| E-4 | **Unauthenticated admin access** — Accessing `/api/admin/*` without token | Critical | All admin routes wrapped with `authenticate()` + `authorize('admin')` | ✅ Implemented |
| E-5 | **Lateral network movement** — Container host breach allows DB access | Critical | Micro-segmentation, Falco HIDS alerting, and dynamic quarantining via Lambda | ✅ Designed |

---

## 4. OWASP Top 10 Mapping

| OWASP Category | Relevant Threats | Status |
|---|---|---|
| **A01: Broken Access Control** | E-1, E-2, E-3, E-4, E-5 | ✅ Mitigated (RBAC, IAP, Subnet Isolation) |
| **A02: Cryptographic Failures** | S-2, S-4, I-4, I-7, S-6 | ✅ Mitigated (mTLS, HSTS, TLS-encrypted DB) |
| **A03: Injection** | T-1, T-2 | ✅ Mitigated (parameterized SQL, DOMPurify) |
| **A04: Insecure Design** | T-3, T-6 | ✅ Mitigated (Server verification, Private VPC) |
| **A05: Security Misconfiguration** | I-6, I-1, D-6 | ✅ Mitigated (Helmet, Secrets Manager, WAF) |
| **A06: Vulnerable Components** | — | ⚠️ Requires dependency auditing (npm audit) |
| **A07: Auth Failures** | S-1, S-3, S-5 | ✅ Mitigated (Auth rate limits, Google OAuth check) |
| **A08: Data Integrity Failures** | T-4, R-1, T-5 | ✅ Mitigated (HMAC signing, audit logs) |
| **A09: Security Logging** | R-1, R-2, R-3, E-5 | ✅ Mitigated (Pino logger, HIDS, GuardDuty logs) |
| **A10: SSRF** | — | Low risk (no user-controlled URL fetching) |

---

## 5. Security Controls Summary

```mermaid
graph LR
    subgraph Perimeter["Edge & Perimeter"]
        A["DDoS Shield\nScrubs Edge L3/L4"]
        B["Edge WAF\nBlocks OWASP & Bots"]
        C["ALB / HTTPS\nEnforces TLS 1.3"]
    end

    subgraph Network["Network Isolation"]
        D["VPC Subnets\nPrivate App & Isolated DB"]
        E["Security Groups\nsg-alb -> sg-app -> sg-db"]
        F["Zero Trust mTLS\nMicroservice Encryption"]
    end

    subgraph HostApp["Host & Application"]
        G["Falco HIDS\nRuntime Syscall Audits"]
        H["JWT Auth & RBAC\nAccess Control"]
        I["Joi Validation\nInput Sanitization"]
    end

    subgraph Data["Data Layer"]
        J["RDS PostgreSQL\nSSL Encrypted Transport"]
        K["Secrets Manager\nAutomatic Secret Rotation"]
        L["Activity Logs\nAudit Trail Database"]
    end

    Perimeter --> Network --> HostApp --> Data
```

---

## 6. Recommendations (Future Improvements)

| Priority | Recommendation | Description |
|---|---|---|
| **P0** | Move JWT refresh token to HttpOnly cookie | Prevents XSS-based token theft |
| **P0** | Add `npm audit` to CI pipeline | Automated vulnerability scanning |
| **P1** | Implement CSRF protection | Add CSRF tokens for state-changing operations |
| **P1** | Restrictive Content Security Policy (CSP) | Set strict script-src and connect-src rules via Helmet |
| **P1** | Dynamic Container Quarantining | Deploy AWS Lambda task to automate IP/SG blocking on HIDS alerts |
| **P2** | Multi-AZ DB Replica Failover | Set up automatic master-standby replication in isolated subnet zones |
| **P2** | Cloud KMS Envelope Encryption | Encrypt sensitive columns using AWS KMS customer managed keys |
| **P3** | Penetration testing | Annual third-party network & app pentest engagement |

---

## 7. Sensitive Data Inventory

| Data Type | Storage | Classification | Protection |
|---|---|---|---|
| Passwords | `users.password` | Critical | bcrypt hashed, never returned in API |
| JWT Secrets | AWS Secrets Manager | Critical | Rotated dynamically, cached in memory |
| Database Credentials | AWS Secrets Manager | Critical | Rotated every 30 days, restricted IAM policy |
| Email addresses | `users.email` | PII | Database access controlled |
| Phone numbers | `users.phone` | PII | Stored for booking contact only |
| Addresses | `sankalpas.address` | PII | Stored for prasad delivery |
| Gotra / Nakshatra / Rashi | `sankalpas.*` | Sensitive Spiritual | Stored for ritual personalization |
| AI chat history | `chat_history` | Personal | Per-user, not shared |
| Location data | Browser GPS | Personal | Processed client-side only, not stored |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
