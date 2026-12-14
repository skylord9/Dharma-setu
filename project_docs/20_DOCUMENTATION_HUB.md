# 🌐 Dharma Setu — Central Master Documentation Portal & Index

**Document Version**: 1.0.0  
**Date**: August 2026  
**Status**: Approved  
**Author**: Dharma Setu Engineering  
**Classification**: Central Master Index

---

## 1. Overview

Welcome to the central documentation portal for **Dharma Setu** ("India's Phygital Spiritual Infrastructure"). This master index unifies and categorizes all **20 technical specifications, architecture designs, user guides, API specifications, and operational manuals** into a single cohesive navigation directory.

---

## 2. Master Documentation Index (Documents 01 – 20)

```
                               ┌─────────────────────────────┐
                               │   DHARMA SETU DOCS PORTAL   │
                               └──────────────┬──────────────┘
                                              │
    ┌──────────────────┬──────────────────────┼──────────────────────┬──────────────────┐
    │                  │                      │                      │                  │
┌───┴────┐        ┌────┴───┐             ┌────┴───┐             ┌────┴───┐         ┌────┴───┐
│ PHASE 1│        │ PHASE 2│             │ PHASE 3│             │ PHASE 4│         │ PHASE 5│
│PLANNING│        │ DESIGN │             │SECURITY│             │ OPS    │         │ MAINT  │
└───┬────┘        └────┬───┘             └────┬───┘             └────┬───┘         └───┬────┘
    │                  │                      │                      │                  │
 01. Vision         04. SRS                10. Threat Model       12. Deployment     14. User Manual
 02. BRD            05. HLD                11. Test Plan          13. Runbook        15. Maintenance
 03. PRD            06. LLD                18. Testing Suite      17. Monitoring     19. Performance
                    07. ERD                                                          20. Master Hub
                    08. API Spec
                    09. UI/UX Spec
```

---

## 3. Directory by Functional Domain

### 3.1 📘 Executive & Product Specifications
- **[01_VISION_DOCUMENT.md](./01_VISION_DOCUMENT.md)** — Product goals, mission, DPI positioning, competitive analysis, success metrics.
- **[02_BRD.md](./02_BRD.md)** — Business requirements document, 3-year revenue projections, stakeholder RACI matrix.
- **[03_PRD.md](./03_PRD.md)** — Product requirements document, 50+ user stories across 8 modules with acceptance criteria.

### 3.2 🏗️ System Architecture & Database Design
- **[04_SRS.md](./04_SRS.md)** — IEEE 830 functional & non-functional requirements.
- **[05_HLD.md](./05_HLD.md)** — High-level design, system architecture, component topology, sequence flows.
- **[06_LLD.md](./06_LLD.md)** — Low-level design, service logic, pseudo-code for the **4 patent-pending algorithms** (*Proof-of-Sankalpa™*, *KarmicPath™*, *Dharma-AI Engine*, *Japa Sadhana Engine*).
- **[07_ERD.md](./07_ERD.md)** — Database entity relationship diagram covering 22+ tables and JSON column schemas.
- **[ARCHITECTURE.md](../ARCHITECTURE.md)** — Base architecture review and scale-ready refactoring proposal.
- **[DHARMA_SETU_ALGORITHMIC_PATENT_SPECIFICATION.md](../DHARMA_SETU_ALGORITHMIC_PATENT_SPECIFICATION.md)** — Formal patent specification for proprietary engines.

### 3.3 🔌 API & UI/UX Specifications
- **[08_API_SPECIFICATION.md](./08_API_SPECIFICATION.md)** — Complete REST API specification for 13 route modules, health probes, auth formats, and error codes.
- **[09_UI_UX_SPECIFICATION.md](./09_UI_UX_SPECIFICATION.md)** — Design system tokens, 27 views, 37 modals, motion animation system, i18n matrix.

### 3.4 🔒 Security, Testing & Quality Assurance
- **[10_THREAT_MODEL.md](./10_THREAT_MODEL.md)** — STRIDE threat model, OWASP Top 10 mitigation mapping, data classification.
- **[11_TEST_PLAN.md](./11_TEST_PLAN.md)** — QA test strategy, unit & integration test cases, CI check pipeline (`npm run ci:check`).
- **[18_TESTING_SUITE_GUIDE.md](./18_TESTING_SUITE_GUIDE.md)** — 10 testing domains: Unit, Integration, API, Security, Pentest, Load, Stress, UI, Regression, AI Evaluation.

### 3.5 🚀 Deployment, Operations & Observability
- **[12_DEPLOYMENT_GUIDE.md](./12_DEPLOYMENT_GUIDE.md)** — Production deployment, Docker build stages, PostgreSQL migration, Nginx reverse proxy.
- **[13_RUNBOOK.md](./13_RUNBOOK.md)** — Operations runbook, incident response playbooks (INC-001 to INC-006), database maintenance.
- **[17_MONITORING_GUIDE.md](./17_MONITORING_GUIDE.md)** — Logs (Pino), Metrics (Prometheus), Traces (OpenTelemetry), Error tracking, Alerts, Grafana dashboards.
- **[DEPLOYMENT.md](../DEPLOYMENT.md)** — Quick-start deployment notes.

### 3.6 📖 Guides, Performance & Maintenance
- **[14_USER_MANUAL.md](./14_USER_MANUAL.md)** — End-user documentation, feature guides, admin guide, PWA installation, FAQ.
- **[15_MAINTENANCE_PLAN.md](./15_MAINTENANCE_PLAN.md)** — Maintenance workflows, dependency update strategy, database vacuum & archival, capacity planning.
- **[19_PERFORMANCE_OPTIMIZATION.md](./19_PERFORMANCE_OPTIMIZATION.md)** — Performance strategy: Caching (`DataCache`), Lazy Loading, CDN, Compression, DB Indexes, Image Optimization.
- **[20_DOCUMENTATION_HUB.md](./20_DOCUMENTATION_HUB.md)** — *This central master directory and portal.*

---

## 4. Documentation Mapping Matrix

| Category | Primary Documents | Target Audience |
|---|---|---|
| **API Docs** | [08_API_SPECIFICATION.md](./08_API_SPECIFICATION.md) | Frontend & Backend Engineers |
| **Architecture Docs** | [05_HLD.md](./05_HLD.md), [06_LLD.md](./06_LLD.md), [ARCHITECTURE.md](../ARCHITECTURE.md) | Software Architects, System Designers |
| **User Guide** | [14_USER_MANUAL.md](./14_USER_MANUAL.md) | Devotees, Pandits, General Public |
| **Admin Guide** | [14_USER_MANUAL.md](./14_USER_MANUAL.md) (Section 4) | Temple & Platform Administrators |
| **Deployment Guide** | [12_DEPLOYMENT_GUIDE.md](./12_DEPLOYMENT_GUIDE.md), [DEPLOYMENT.md](../DEPLOYMENT.md) | DevOps & Site Reliability Engineers |
| **Security Guide** | [10_THREAT_MODEL.md](./10_THREAT_MODEL.md) | Security Auditors & Lead Developers |
| **Database Docs** | [07_ERD.md](./07_ERD.md), [`schema.sql`](../backend/scripts/schema.sql) | Database Administrators & Backend Devs |

---

## Current launch scope

The documents in this hub combine current behavior and proposed product designs. See the [User Manual](./14_USER_MANUAL.md) and [API Specification](./08_API_SPECIFICATION.md) for launch controls, catalog management, and order behavior in the current app.

## 5. Maintenance of Documentation

All documentation is stored in version control alongside the source code. Any architectural change, new API endpoint, or database modification must include corresponding updates to these documentation files as part of the Pull Request checklist.

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
