# 📊 Dharma Setu — Monitoring & Observability Guide

**Document Version**: 1.0.0  
**Date**: August 2026  
**Status**: Approved  
**Author**: Dharma Setu Engineering  
**Classification**: Technical — Operations & Reliability

---

## 1. Executive Summary

This document details the monitoring, logging, metrics, tracing, error tracking, alerting, and dashboard infrastructure for **Dharma Setu**. A robust observability stack is essential to ensure 99.5%+ availability and under 500ms p95 API latency during high-volume festival periods (e.g., Navratri, Diwali, Maha Shivaratri).

---

## 2. Telemetry Architecture Overview

```
                                  ┌───────────────────────────────┐
                                  │      CLIENT BROWSER (PWA)     │
                                  │ • Web Vitals (LCP, CLS, INP)  │
                                  │ • ErrorBoundary Exceptions    │
                                  └───────────────┬───────────────┘
                                                  │ HTTP Telemetry
                                                  ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           DHARMA SETU BACKEND SYSTEM                             │
│                                                                                 │
│  ┌────────────────────────┐   ┌────────────────────────┐   ┌─────────────────┐  │
│  │     Pino Logger        │   │    Prometheus Exporter │   │ OpenTelemetry   │  │
│  │ • Structured JSON Logs │   │ • HTTP Metrics         │   │ • Traces        │  │
│  │ • Request/Response Context│ │ • DB Connection Pool   │   │ • Route Span ID │  │
│  └───────────┬────────────┘   └───────────┬────────────┘   └────────┬────────┘  │
└──────────────┼────────────────────────────┼─────────────────────────┼───────────┘
               │                            │                         │
               ▼                            ▼                         ▼
┌────────────────────────────┐  ┌────────────────────────┐  ┌─────────────────────┐
│    LOG AGGREGATOR          │  │    PROMETHEUS TSDB     │  │   JAEGER / TEMPO    │
│ (Loki / Datadog / ELK)     │  │ (Metrics Collector)    │  │ (Tracing Storage)   │
└──────────────┬─────────────┘  └───────────┬────────────┘  └─────────┬───────────┘
               │                            │                         │
               └────────────────────────────┼─────────────────────────┘
                                            ▼
                                ┌────────────────────────┐
                                │   GRAFANA DASHBOARDS   │
                                │   + ALERTMANAGER       │
                                └────────────────────────┘
```

---

## 3. Structured Logging (`Pino`)

Dharma Setu uses **Pino** (`backend/logger.js`) as its primary logging framework due to its low overhead and structured JSON format.

### 3.1 Log Levels & Standard Output

| Level | Value | Usage | Production Threshold |
|---|---|---|---|
| `fatal` | 60 | System crash, unrecoverable DB failure | Active |
| `error` | 50 | 5xx API failures, failed external API calls | Active |
| `warn` | 40 | 4xx client errors, auth failures, degraded state | Active |
| `info` | 30 | Startup events, database migrations, background jobs | Active |
| `debug` | 20 | Route execution, SQL query timing | Disabled in Prod |
| `trace` | 10 | Verbose step-by-step execution | Disabled |

### 3.2 Standard JSON Log Schema

All log events conform to the following JSON structure:

```json
{
  "level": 30,
  "time": 1722835200000,
  "pid": 1234,
  "hostname": "api-server-prod-01",
  "method": "POST",
  "path": "/api/bookings",
  "status": 201,
  "durationMs": 42,
  "userId": 105,
  "traceId": "a8f9c210b45",
  "msg": "Booking created successfully"
}
```

---

## 4. Metrics Collection

Metrics are categorized into **System Metrics**, **Application Metrics**, and **Business Metrics**.

### 4.1 Key Performance Metrics

```
                     ┌─────────────────────────────────────────┐
                     │          CORE METRICS SLIs               │
                     ├─────────────────────────────────────────┤
                     │ 1. Latency (p50 < 100ms, p95 < 500ms)   │
                     │ 2. Traffic (Req/sec per route)          │
                     │ 3. Error Rate (5xx < 0.1%)              │
                     │ 4. Saturation (CPU < 80%, RAM < 85%)    │
                     └─────────────────────────────────────────┘
```

### 4.2 Application & DB Metrics Inventory

| Metric Name | Type | Labels | Purpose |
|---|---|---|---|
| `http_requests_total` | Counter | `method`, `route`, `status` | Track request volume and error rates |
| `http_request_duration_seconds` | Histogram | `method`, `route` | Latency distribution (p50, p95, p99) |
| `db_pool_connections_active` | Gauge | `driver` | PostgreSQL active connection count |
| `db_pool_connections_idle` | Gauge | `driver` | PostgreSQL idle connection count |
| `db_query_duration_seconds` | Histogram | `operation`, `table` | Database query performance |
| `ai_api_requests_total` | Counter | `provider`, `model`, `status` | Track Gemini vs. Groq API calls |
| `ai_api_duration_seconds` | Histogram | `provider`, `model` | AI response latency tracking |
| `sankalpa_verifications_total` | Counter | `status` | Verified vs. failed Sankalpa count |

---

## 5. Distributed Tracing

Dharma Setu uses **OpenTelemetry** headers (`X-Trace-ID`, `X-Span-ID`) to correlate requests across client SPA, Express routes, services, and database queries.

```
Client HTTP Request (Header: X-Trace-ID: 9a3f8b...)
  │
  ├──► Express Route Middleware [Span: /api/bookings]
  │     │
  │     ├──► BookingService.createBooking() [Span: service.booking]
  │     │     │
  │     │     ├──► PostgreSQL INSERT Query [Span: db.insert.bookings]
  │     │     │
  │     │     └──► GrowthService.awardXP() [Span: service.growth]
  │     │
  │     └──► Response Sent (Status 201) [Trace Duration: 45ms]
```

---

## 6. Error Tracking System

### 6.1 Backend Error Handling Pipeline

All unhandled exceptions pass through `backend/index.js` global error middleware and are categorized using custom `AppError` subclasses:

```javascript
// Error hierarchy mapping
AppError (base)
  ├── ValidationError      -> 400 Bad Request
  ├── AuthenticationError  -> 401 Unauthorized
  ├── AuthorizationError   -> 403 Forbidden
  ├── NotFoundError        -> 404 Not Found
  ├── ConflictError       -> 409 Conflict
  └── RateLimitError       -> 429 Too Many Requests
```

### 6.2 Frontend Exception Capture (`ErrorBoundary.tsx`)

React component crashes are captured by `ErrorBoundary.tsx` and logged with component stack traces:

- **User Action**: Fallback UI displayed with "Retry" button.
- **Telemetry Event**: Error details dispatched to backend exception logger.

---

## 7. Alerting Rules & Thresholds

Alerts are managed via **Prometheus Alertmanager** connected to PagerDuty and Slack channels (`#alerts-dharma-setu`).

```
                              ┌───────────────────────────┐
                              │    ALERTMANAGER RULES     │
                              └─────────────┬─────────────┘
                                            │
        ┌───────────────────────────────────┼───────────────────────────────────┐
        │                                   │                                   │
┌───────┴───────────────┐           ┌───────┴───────────────┐           ┌───────┴───────────────┐
│     CRITICAL (P0)     │           │      HIGH (P1)        │           │     WARNING (P2)      │
│ • Service Down        │           │ • 5xx Error Rate > 1% │           │ • DB Pool > 85%       │
│ • DB Connection Lost  │           │ • p95 Latency > 2s    │           │ • CPU > 80%           │
│ • Notification: Phone │           │ • Notification: Slack │           │ • Notification: Email │
└───────────────────────┘           └───────────────────────┘           └───────────────────────┘
```

### 7.1 Alert Specification Matrix

| Alert Name | Condition | Severity | Notification Channel |
|---|---|---|---|
| `ServiceUnavailable` | `up == 0` for 1m | Critical (P0) | PagerDuty / SMS |
| `DatabaseConnectionFailed` | `db_pool_connections_active == 0` for 30s | Critical (P0) | PagerDuty / SMS |
| `HighErrorRate` | `rate(http_requests_total{status=~"5.."}[5m]) > 0.01` | High (P1) | Slack `#alerts-prod` |
| `HighLatency` | `histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 2.0` | High (P1) | Slack `#alerts-prod` |
| `AIQuotaNearLimit` | `ai_api_requests_total > 80% daily_limit` | Warning (P2) | Slack `#alerts-dev` |
| `DiskSpaceLow` | `node_filesystem_free_bytes / node_filesystem_size_bytes < 0.15` | Warning (P2) | Email |

---

## 8. Dashboard Specifications

Grafana dashboards are configured to visualize real-time health and performance.

### 8.1 Dashboard 1: Executive & Operational Health

- **Top Panel**: Real-time MAU, Active Sessions, Total Daily Bookings, Total Daily Revenue.
- **Middle Panel**: Latency heatmaps (p50, p95, p99), HTTP Status Code breakdown (2xx, 4xx, 5xx).
- **Bottom Panel**: Real-time queue length for remote Sankalpa processing.

### 8.2 Dashboard 2: Infrastructure & Database

- **CPU & Memory**: Node.js heap usage, RSS, event loop delay.
- **PostgreSQL Pool**: Active vs. idle connections, transaction rollback rate, table lock wait time.
- **AI Performance**: Gemini vs. Groq response times, fallback trigger counter, token consumption rate.

---

## 9. Document Cross-References

- [13_RUNBOOK.md](./13_RUNBOOK.md) — Incident response procedures for triggered alerts
- [12_DEPLOYMENT_GUIDE.md](./12_DEPLOYMENT_GUIDE.md) — Prometheus & Grafana setup instructions
- [04_SRS.md](./04_SRS.md) — Non-functional reliability and performance metrics

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
