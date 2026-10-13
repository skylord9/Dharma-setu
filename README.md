<div align="center">

# 🙏 Dharma Setu

**India's Phygital Spiritual Infrastructure**

*Temple Bookings, Poojas, Yatras, Live Darshan, Sacred Texts, Panchang, Patent-Pending Spiritual Engines & Community — all in one unified platform.*

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Database](https://img.shields.io/badge/Database-Postgres%20%7C%20JSON--Driver-336791?logo=postgresql&logoColor=white)](#-database)
[![Docs](https://img.shields.io/badge/Specifications-21%20Documents-FF6F00)](#-comprehensive-engineering-documentation-portal)
[![Patents](https://img.shields.io/badge/Patents-4%20Proprietary%20Engines-8E24AA)](./DHARMA_SETU_ALGORITHMIC_PATENT_SPECIFICATION.md)
[![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?logo=pwa&logoColor=white)](#)
[![i18n](https://img.shields.io/badge/Languages-EN%20%7C%20HI%20%7C%20TE-FF9800)](#)

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Comprehensive Engineering Documentation Portal](#-comprehensive-engineering-documentation-portal)
- [Patent-Pending Algorithmic Core](#-patent-pending-algorithmic-core)
- [AI Architecture & Multi-Provider Design](#-ai-architecture--multi-provider-design)
- [Features & Capabilities](#-features--capabilities)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Database Architecture (Dual-Driver)](#-database-architecture-dual-driver)
- [Docker Deployment](#-docker-deployment)
- [Available Scripts](#-available-scripts)
- [License](#-license)

---

## 🌟 Overview

**Dharma Setu** is an enterprise-grade, phygital spiritual infrastructure platform designed to bridge ancient Indian spiritual traditions with modern digital systems. It powers verified temple darshan, pooja scheduling, customized pilgrimage (*yatra*) itineraries, digital scripture libraries, daily panchang calculations, authentic spiritual products (*Dharma Mart*), and satsang community interactions.

The platform is engineered according to a complete suite of **21 formal engineering specifications** covering product vision, IEEE 830 system requirements, high- and low-level designs, database schemas, threat models, testing suites, and infrastructure security protocols.

---

## 📚 Comprehensive Engineering Documentation Portal

Dharma Setu features an exhaustive, production-grade documentation library located in [`project_docs/`](./project_docs/20_DOCUMENTATION_HUB.md) and the root repository:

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
                    07. ERD                21. Infra Security                        20. Master Hub
                    08. API Spec
                    09. UI/UX Spec
```

### 1. Product Strategy & Business Specifications
- **[01_VISION_DOCUMENT.md](./project_docs/01_VISION_DOCUMENT.md)** — Vision, Digital Public Infrastructure (DPI) positioning, competitive analysis, and long-term roadmap.
- **[02_BRD.md](./project_docs/02_BRD.md)** — Business Requirements Document, revenue models, financial projections, stakeholder RACI matrix.
- **[03_PRD.md](./project_docs/03_PRD.md)** — Product Requirements Document, 50+ user stories across 8 core modules with explicit acceptance criteria.

### 2. System Architecture & Database Design
- **[04_SRS.md](./project_docs/04_SRS.md)** — Software Requirements Specification (IEEE 830 compliant).
- **[05_HLD.md](./project_docs/05_HLD.md)** — High-Level Design, distributed micro-modular topologies, and sequence flows.
- **[06_LLD.md](./project_docs/06_LLD.md)** — Low-Level Design, service layer design, and pseudo-code implementations.
- **[07_ERD.md](./project_docs/07_ERD.md)** — Entity Relationship Diagram covering 22+ relational entities and JSON document structures.
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** — Clean Architecture refactoring guide, component decoupling, and repository layering.
- **[DHARMA_SETU_ALGORITHMIC_PATENT_SPECIFICATION.md](./DHARMA_SETU_ALGORITHMIC_PATENT_SPECIFICATION.md)** — Formal algorithmic patent disclosures for proprietary spiritual compute engines.

### 3. Interface & Experience Specifications
- **[08_API_SPECIFICATION.md](./project_docs/08_API_SPECIFICATION.md)** — Complete OpenAPI/REST API specification across 13 routing domains.
- **[09_UI_UX_SPECIFICATION.md](./project_docs/09_UI_UX_SPECIFICATION.md)** — Design system tokens, typography, 27 views, 37 modals, motion micro-interactions, and i18n matrix.

### 4. Security, Testing & Quality Assurance
- **[10_THREAT_MODEL.md](./project_docs/10_THREAT_MODEL.md)** — STRIDE threat matrix, OWASP Top 10 mitigations, and data classification.
- **[11_TEST_PLAN.md](./project_docs/11_TEST_PLAN.md)** — Comprehensive QA test strategy, test matrix, and CI check pipelines.
- **[18_TESTING_SUITE_GUIDE.md](./project_docs/18_TESTING_SUITE_GUIDE.md)** — 10 Testing Domains: Unit, Integration, API, Security, Pentest, Load, Stress, UI, Regression, and AI Eval.
- **[21_INFRASTRUCTURE_SECURITY.md](./project_docs/21_INFRASTRUCTURE_SECURITY.md)** — Defense-in-depth perimeter, Cloudflare WAF, private VPC subnets, AWS KMS, and HIDS audit logging.

### 5. Deployment, Operations & SRE
- **[12_DEPLOYMENT_GUIDE.md](./project_docs/12_DEPLOYMENT_GUIDE.md)** — Multi-stage Docker builds, Nginx reverse proxy configuration, and PostgreSQL provisioning.
- **[13_RUNBOOK.md](./project_docs/13_RUNBOOK.md)** — SRE Incident Runbook containing alert remediation procedures (INC-001 through INC-006).
- **[17_MONITORING_GUIDE.md](./project_docs/17_MONITORING_GUIDE.md)** — Pino structured logging, Prometheus metric definitions, OpenTelemetry tracing, and Grafana dashboards.
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** — Fast-track production rollout and database verification guide.

### 6. User Guides, Performance & Documentation Portal
- **[14_USER_MANUAL.md](./project_docs/14_USER_MANUAL.md)** — End-user manual, temple administrator guide, pandit portal guide, and troubleshooting FAQ.
- **[15_MAINTENANCE_PLAN.md](./project_docs/15_MAINTENANCE_PLAN.md)** — Planned maintenance cycles, database vacuum schedules, and disaster recovery SLA.
- **[19_PERFORMANCE_OPTIMIZATION.md](./project_docs/19_PERFORMANCE_OPTIMIZATION.md)** — In-memory caching (`DataCache`), lazy loading, code splitting, and index tuning.
- **[20_DOCUMENTATION_HUB.md](./project_docs/20_DOCUMENTATION_HUB.md)** — Central navigation portal and document cross-reference index.

---

## ⚙️ Patent-Pending Algorithmic Core

Dharma Setu is distinguished by 4 proprietary algorithms documented in the [Algorithmic Patent Specification](./DHARMA_SETU_ALGORITHMIC_PATENT_SPECIFICATION.md):

1. **Proof-of-Sankalpa™ (PoS)**: Cryptographic verification of spiritual commitments and decentralized merit/Amrit reward minting.
2. **KarmicPath™**: Dynamic spiritual progression graph utilizing topological sorting and personalized daily habit milestones.
3. **Dharma-AI Engine**: Sacred context-grounded reasoning engine featuring verifiable scriptural attribution and multi-provider failover.
4. **Japa Sadhana Engine**: Real-time phonetic cadence and mantra repetition verification engine.

---

## 🤖 AI Architecture & Multi-Provider Design

Dharma Setu implements an **AI Provider Adapter Pattern** (`backend/adapters/aiAdapter.js`) that abstracts external LLM services into an interchangeable interface:

- **Primary Provider**: Google Gemini (`gemini-2.5-flash`) via the official `@google/genai` SDK.
- **Secondary / Fallback Provider**: Groq (`llama-3.3-70b-versatile`) via `groq-sdk`.
- **Offline / Local Fallback**: Rule-based scriptural fallback system providing pre-indexed authentic verse answers if no external AI keys are configured.

> [!NOTE]
> **External AI keys are completely optional for local development and core features.**
> Temple exploration, darshan bookings, pooja ceremonies, sacred scriptures, panchang calculations, yatra planning, dharma mart, and community satsang operate fully offline or with the built-in database without requiring any third-party AI keys.

---

## ✨ Features & Capabilities

### 🛕 Temple & Darshan Management
- **Temple Explorer**: Search 100+ historic temples across India with crowd level estimators and darshan timings.
- **Online Darshan & Pooja Booking**: Automated scheduling with instant digital confirmation tokens.
- **VR Darshan**: Immersive 360° virtual temple experiences.

### 📖 Sacred Knowledge & Scripture Hub
- **Vedic Library**: Comprehensive reader for Avadhuta Gita, Vedas, Upanishads, and sacred stotras.
- **Sloka of the Day**: Curated daily verses with Sanskrit originals, transliterations, and spiritual interpretations.
- **AI Guru Guidance**: Scripture-grounded interactive counselor providing contextual spiritual insights.

### 🧘 Spiritual Practice & Sadhana
- **Meditation Sanctuary**: Guided meditation sessions with ambient singing bowls and cosmic audio landscapes.
- **Chakra Balancing**: Interactive 7-chakra resonance visualizers and affirmations.
- **Vedic Panchang**: Precise Hindu lunar calendar displaying Tithi, Nakshatra, Rahu Kalam, and auspicious muhurtas.

### 🚌 Yatra (Pilgrimages)
- **Dynamic Yatra Planner**: Multi-day itinerary builder with transit calculation and custom packing lists.
- **Sacred Circuits**: Curated routes for 12 Jyotirlingas, Char Dham, and Shakti Peethas.
- **State Sanctuary**: Interactive state-by-state pilgrimage navigator.

### 🛒 Dharma Mart & Community
- **Authentic Spiritual Commerce**: Certified rudraksha, pooja samagri, and sacred literature.
- **Satsang Discussions**: Community sharing, experience logs, and discussion forums.
- **Pandit Registry**: Verified pandit directory for Vedic home rituals.

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client[React 19 Frontend<br/>Tailwind CSS v4 + Motion] -->|HTTPS / WAF| Express[Express 5 API Gateway<br/>Port 5000]
    Express -->|Auth & Validation| Middleware[JWT & Joi Middleware]
    Middleware -->|Routing| Routes[13 Domain Routers]
    Routes -->|Service Layer| Services[Business Domain Services]
    Services -->|Dual-Driver ORM/DB| DBAdapter[Database Driver db.js]
    DBAdapter -->|Local Dev| JSONDB[(JSON Flat-File Database)]
    DBAdapter -->|Production| PGDB[(PostgreSQL RDS Cluster)]
    Services -->|AI Engine| AIAdapter[AIProviderAdapter]
    AIAdapter -->|Primary| Gemini[Google Gemini API]
    AIAdapter -->|Failover| Groq[Groq Llama-3 API]
    AIAdapter -->|Fallback| LocalRules[Scriptural Rule Engine]
```

---

## 💻 Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React 19, TypeScript, Vite 6 | High-performance reactive client application |
| **Styling** | Tailwind CSS 4, CSS Variables | Divine spiritual aesthetic with theme switching |
| **Animations** | Motion (Framer Motion) | Sacred micro-interactions and smooth transitions |
| **Backend** | Node.js (v20+), Express 5 | High-throughput REST API server |
| **Database** | PostgreSQL (Prod) / JSON Driver (Dev) | Flexible dual-storage data layer |
| **AI Layer** | Multi-Provider (Gemini & Groq) | Context-grounded Dharma-AI spiritual guidance |
| **Security** | Helmet, CORS, Express Rate Limit, JWT | Defense-in-depth API protection |
| **PWA** | Vite PWA Plugin, Service Workers | Offline-first mobile and desktop installability |

---

## 🚀 Getting Started

### Prerequisites

- **[Node.js](https://nodejs.org)** (v20 or higher)
- **npm** (v10 or higher)
- *(Optional)* Gemini or Groq API key for live AI Guru chat features.

### 1. Clone & Install

```bash
# Clone the repository
git clone https://github.com/your-username/dharma-setu.git
cd dharma-setu

# Install frontend and backend dependencies
npm install
```

### 2. Environment Configuration

Create a local `.env` file from the example:

```bash
cp .env.example .env
```

Default configuration for local development:

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=super_secret_jwt_key_for_development_purposes_only
JWT_REFRESH_SECRET=super_secret_refresh_jwt_key_for_development_purposes

# Optional: Add your AI API key if testing the AI Guru live model
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here
```

### 3. Run the Development Server

You can run both the frontend and backend concurrently with a single command:

```bash
npm run dev:fullstack
```

Or run them individually in separate terminal sessions:

```bash
# Terminal 1: Frontend (Vite on http://localhost:5173)
npm run dev

# Terminal 2: Backend (Express on http://localhost:5000)
npm run server
```

Open your browser at `http://localhost:5173`.

---

## 🗄️ Database Architecture (Dual-Driver)

Dharma Setu features an abstract storage layer (`backend/db/`):

1. **JSON Driver (Zero-Setup Default)**:
   - Data stored in `backend/database/*.json`.
   - Out-of-the-box readiness with zero database configuration required for rapid local development.
2. **PostgreSQL Driver (Production)**:
   - Activated automatically whenever `DATABASE_URL` is configured in `.env`.
   - Schema defined in `backend/scripts/schema.sql`.

### Database Management Commands

```bash
# Apply schema to PostgreSQL
npm run db:migrate

# Seed existing JSON data into PostgreSQL
npm run db:seed

# Reset and re-apply PostgreSQL schema
npm run db:reset
```

---

## 🐳 Docker Deployment

A multi-stage production container image is ready for container orchestrators (Kubernetes, AWS ECS, GCP Cloud Run):

```bash
# Build Docker image
docker build -t dharma-setu:latest .

# Run container with environment configuration
docker run -p 5000:5000 --env-file .env dharma-setu:latest
```

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Starts the Vite frontend dev server |
| `npm run server` | Starts the Express 5 backend API server |
| `npm run dev:fullstack` | Concurrently runs both frontend and backend |
| `npm run build` | Compiles the production TypeScript & React bundle |
| `npm run lint` | Runs TypeScript type checking across the project |
| `npm run preview` | Previews the compiled production build locally |
| `npm run db:migrate` | Applies the idempotent PostgreSQL schema |
| `npm run db:seed` | Seeds JSON records into PostgreSQL |
| `npm run db:reset` | Resets the PostgreSQL database and re-runs migrations |

---

## 📄 License

Private and proprietary. All rights reserved. © 2026 Dharma Setu Technologies.

<div align="center">

**Built with reverence for the global spiritual community.**

*Dharma Setu — The Bridge to Dharma*

</div>
#   D h a r m a - s e t u  
 