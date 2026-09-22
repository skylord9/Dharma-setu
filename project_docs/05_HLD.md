# Part 5: High-Level Design (HLD)

**Document Version:** 1.0.0  
**Date:** August 2026  
**Status:** Approved  
**Author:** Dharma Setu Engineering  
**Classification:** Internal — Technical Architecture

---

## 1. Introduction

This High-Level Design document describes the overall system architecture of the Dharma Setu platform — India's first Phygital Spiritual Infrastructure. It covers the component architecture, data flow, technology stack justification, deployment strategy, and cross-cutting concerns such as security, caching, and observability.

### 1.1 Purpose

Provide engineering teams with a clear, top-level architectural blueprint that:
- Maps every product module (PRD) to technical components
- Justifies the technology stack selection
- Defines integration boundaries and data flow
- Establishes deployment and scaling strategy

### 1.2 Scope

Covers the full-stack architecture including:
- Frontend (React 19 PWA)
- Backend (Node.js / Express 5 API)
- Data Layer (Dual-Driver: JSON dev / PostgreSQL prod)
- AI Layer (Gemini + Groq)
- Proprietary Engines (Proof-of-Sankalpa™, KarmicPath™, Dharma-AI, NavagrahaReasoning)
- Infrastructure (Docker, Nginx, CI/CD)

---

## 2. System Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │  React 19 + TypeScript + Tailwind 4 (PWA)               │    │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌─────────┐          │    │
│  │  │ Views  │ │ Modals │ │Contexts│ │ Hooks   │          │    │
│  │  └────────┘ └────────┘ └────────┘ └─────────┘          │    │
│  │  ┌────────┐ ┌──────────┐ ┌──────────────────┐          │    │
│  │  │Services│ │AI Service│ │Proprietary Engines│          │    │
│  │  │(HTTP)  │ │(Gemini)  │ │(PoS™, KP™, DA)  │          │    │
│  │  └────────┘ └──────────┘ └──────────────────┘          │    │
│  └──────────────────────────────────────────────────────────┘    │
│                          ↕ HTTPS / REST API                      │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │                    API GATEWAY LAYER                      │    │
│  │  Nginx → Express 5 (Helmet, CORS, CSRF, Rate Limiter)   │    │
│  └──────────────────────────────────────────────────────────┘    │
│                          ↕                                       │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │                  APPLICATION LAYER                        │    │
│  │  ┌────────┐ ┌──────────┐ ┌────────────┐ ┌────────────┐  │    │
│  │  │ Routes │→│ Services │→│Repositories│→│ DB Drivers │  │    │
│  │  │(14 API)│ │(Business)│ │(Data Layer)│ │(Dual-Mode) │  │    │
│  │  └────────┘ └──────────┘ └────────────┘ └────────────┘  │    │
│  │  ┌──────────────────────────────────────────────────┐    │    │
│  │  │ Cross-Cutting: Auth, Validation, Logging, Cache  │    │    │
│  │  └──────────────────────────────────────────────────┘    │    │
│  └──────────────────────────────────────────────────────────┘    │
│                          ↕                                       │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │                     DATA LAYER                            │    │
│  │  ┌────────────┐  ┌────────────┐  ┌──────────────────┐   │    │
│  │  │ JSON Files │  │ SQLite DB  │  │ PostgreSQL (Prod)│   │    │
│  │  │ (dev mode) │  │ (dev mode) │  │ (production)     │   │    │
│  │  └────────────┘  └────────────┘  └──────────────────┘   │    │
│  └──────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
```

### 2.1 Architecture Style

**Layered Clean Architecture** with clear separation of concerns:

| Layer | Responsibility | Key Files |
|-------|---------------|-----------|
| **Routes** | HTTP endpoint definition, request validation | `backend/routes/*.js` |
| **Services** | Business logic, orchestration | `backend/services/*.js` |
| **Repositories** | Data access abstraction | `backend/repositories/*.js` |
| **DB Drivers** | Storage implementation (JSON/SQLite/PG) | `backend/db/*.js` |

### 2.2 Design Patterns Employed

| Pattern | Usage | Location |
|---------|-------|----------|
| Observer / EventBus | Decoupled event handling | `backend/events/` |
| Strategy | AI provider failover (Gemini → Groq) | `backend/strategies/` |
| Adapter | DB driver abstraction | `backend/adapters/` |
| Builder | Yatra plan construction | `backend/builders/` |
| Singleton | EventBus, DI Container | `backend/container/` |
| CQRS | Command/Query separation for bookings | `backend/cqrs/` |
| Event Sourcing | Sankalpa lifecycle tracking | `backend/eventSourcing/` |
| Repository | Data access abstraction | `backend/repositories/` |

---

## 3. Component Architecture

### 3.1 Frontend Components

The frontend is built as a **Single Page Application (SPA)** using React 19 with TypeScript and delivered as a Progressive Web App.

#### Module Map

| Module | Primary Components | Size |
|--------|-------------------|------|
| **Home** | `Home.tsx`, `PillarGrid.tsx`, `SlokaWidget.tsx` | Landing page with animated pillars |
| **Temples** | `GridView.tsx`, `TempleCard.tsx`, `TempleDetail.tsx` | Temple discovery & detail |
| **Poojas** | `PoojaCard.tsx`, `PoojaBookingModal.tsx`, `PoojaModal.tsx` | Pooja browsing & booking |
| **Yatras** | `YatraCard.tsx`, `YatraPlannerView.tsx`, `YatraBookingModal.tsx` | Pilgrimage planning |
| **Knowledge** | `KnowledgeView.tsx`, `BookReader.tsx`, `ScriptureQueryModal.tsx` | Vedic library & reader |
| **Spiritual** | `MeditationZone.tsx`, `ChantingZone.tsx`, `ChakraSanctuary.tsx` | Practice modules |
| **Community** | `SatsangView.tsx`, `ChatRoom.tsx`, `PanditsView.tsx` | Social & messaging |
| **Commerce** | `DharmaMart.tsx`, `AIShopper.tsx`, `SatvikTraceModal.tsx` | E-commerce |
| **Gamification** | `DivyaMarga.tsx`, `DailyTasks.tsx`, `AmritCollector.tsx` | XP, streaks, badges |
| **Admin** | `AdminDashboard.tsx` | Content & user management |

#### State Management

| Concern | Solution | File |
|---------|----------|------|
| Authentication | React Context + JWT | `contexts/AuthContext.tsx` |
| UI State (Modals) | React Context | `contexts/ModalContext.tsx` |
| Notifications | React Context | `contexts/NotificationContext.tsx` |
| Spiritual Journey | React Context | `contexts/SpiritualJourneyContext.tsx` |
| Theme | React Context | `contexts/ThemeContext.tsx` |
| Toasts | React Context | `contexts/ToastContext.tsx` |
| Yatra Planning | React Context | `contexts/YatraPlannerContext.tsx` |
| Server Data | Custom hooks + fetch | `hooks/useAppData.ts` |

### 3.2 Backend Components

#### Route Architecture (14 API Modules)

| Route | Endpoint | Purpose |
|-------|----------|---------|
| `auth.js` | `/api/auth` | Registration, login, Google OAuth, JWT refresh |
| `temples.js` | `/api/temples` | Temple CRUD, search, community submission |
| `poojas.js` | `/api/poojas` | Pooja catalog, filtering |
| `yatras.js` | `/api/yatras` | Yatra packages, KarmicPath™ recommendations |
| `sankalpas.js` | `/api/sankalpas` | Remote seva, Proof-of-Sankalpa™ verification |
| `bookings.js` | `/api/bookings` | Darshan/pooja/yatra booking lifecycle |
| `books.js` | `/api/books` | Scripture catalog |
| `ai.js` | `/api/ai` | AI Guru chat, scripture query |
| `chats.js` | `/api/chats` | Satsang chat rooms |
| `posts.js` | `/api/posts` | Community feed |
| `users.js` | `/api/users` | Profile management, following |
| `growth.js` | `/api/growth` | XP, levels, streaks, daily tasks |
| `admin.js` | `/api/admin` | Admin dashboard operations |
| `notifications.js` | `/api/notifications` | Multi-channel notification system |

#### Service Layer (19 Services)

Core services include:
- **`authService.js`** — JWT generation, bcrypt hashing, Google OAuth verification
- **`authorizationService.js`** — RBAC enforcement, permission checks
- **`aiService.js`** — Gemini/Groq integration with failover strategy
- **`proofOfSankalpaService.js`** — Cryptographic verification engine (SHA-256, Haversine geofencing)
- **`karmicPathService.js`** — Vedic astrology route optimization
- **`bookingService.js`** — Booking lifecycle (create, reschedule, cancel)
- **`notificationService.js`** — Multi-channel dispatch (email, SMS, push, WhatsApp)
- **`cacheService.js`** — In-memory LRU cache with TTL

### 3.3 Data Layer — Dual-Driver Architecture

The data layer uses a **Strategy Pattern** to abstract storage:

```
          db.read('temples')
                │
                ▼
     ┌─────────────────────┐
     │   DB Driver Router   │  ← backend/db/index.js
     │   (selects driver)   │
     └──────┬──────┬───────┘
            │      │
    ┌───────▼─┐  ┌─▼────────┐
    │JSON/SQLite│  │PostgreSQL│
    │ (dev)    │  │ (prod)   │
    └──────────┘  └──────────┘
```

| Driver | File | When Used |
|--------|------|-----------|
| `jsonDriver.js` | `backend/db/jsonDriver.js` | `DATABASE_URL` not set |
| `sqliteDriver.js` | `backend/db/sqliteDriver.js` | SQLite development mode |
| `pgDriver.js` | `backend/db/pgDriver.js` | `DATABASE_URL` is set (production) |
| `tursoDriver.js` | `backend/db/tursoDriver.js` | Turso/LibSQL cloud database |

The **`schema-map.js`** file provides a centralized mapping between JavaScript object fields (camelCase) and SQL columns (snake_case), enabling transparent bi-directional conversion.

### 3.4 AI Layer

| Provider | Purpose | Failover |
|----------|---------|----------|
| Google Gemini | Primary AI Guru, Scripture Query, Shopping Assistant | → Groq |
| Groq (Llama) | Fallback AI provider | → Graceful error |

AI interactions go through:
1. `backend/routes/ai.js` — Rate-limited API endpoints
2. `backend/services/aiService.js` — Provider abstraction + prompt engineering
3. `backend/services/aiSecurityService.js` — Input/output safety filtering

### 3.5 Proprietary Engines

| Engine | Description | Location |
|--------|-------------|----------|
| **Proof-of-Sankalpa™** | Cryptographic + geofenced + acoustic verification of remote rituals | Backend: `services/proofOfSankalpaService.js`, Frontend: `services/proofOfSankalpaEngine.ts` |
| **KarmicPath™** | AI + Vedic astrology temple recommendation engine | Backend: `services/karmicPathService.js`, Frontend: `services/karmicPathEngine.ts` |
| **Dharma-AI** | Offline TF-IDF + fuzzy Sanskrit search engine | Frontend: `services/dharmaEngine.ts` |
| **NavagrahaReasoning** | Planetary transit analysis for spiritual timing | Frontend: `components/NavagrahaOrbitWheel.tsx` |

---

## 4. Data Flow Diagrams

### 4.1 Darshan Booking Flow

```
User → TempleCard → [Crowd Check] → DarshanBookingModal
                         │
                    [High Crowd?]──Yes──→ CrowdAlertModal → Alternative Temple
                         │
                        No
                         │
                         ▼
          Fill Details → POST /api/bookings → BookingService
                              │
                         ┌────▼────┐
                         │ DB Write│ → Activity Log → Notification
                         └─────────┘
                              │
                         ┌────▼────┐
                         │Confirm  │ → BookingConfirmationModal
                         └─────────┘
```

### 4.2 Proof-of-Sankalpa™ Verification Flow

```
Devotee creates Sankalpa → POST /api/sankalpas
    │
    ▼
Pandit accepts → PUT /api/sankalpas/:id/status {status: "Accepted"}
    │
    ▼
Pandit performs ritual at temple → Records GPS + timestamp + audio
    │
    ▼
POST /api/sankalpas/:id/verify
    │
    ├── 1. Haversine GPS check (≤50m from Garbhagriha)
    ├── 2. Muhurat window check (within scheduled time)
    ├── 3. Acoustic phonetic analysis (Name + Gotra detection)
    │
    ▼
Compute Trust Score (0-100) → Generate SHA-256 Hash → Certificate ID
    │
    ├── Score ≥ 75 → ✅ Verified → Certificate generated
    └── Score < 75 → ⚠️ Needs review
    │
    ▼
GET /api/sankalpas/:id/certificate → QR Code for devotee
```

### 4.3 KarmicPath™ Recommendation Flow

```
User provides astral profile → POST /api/yatras/karmic-path
    │
    ├── nakshatra, rashi, ishtaDevata, activeDosha
    │
    ▼
Fetch all temples → Apply multi-constraint scoring:
    │
    ├── 1. Nakshatra ↔ Temple Planet alignment (Vedic astrology)
    ├── 2. Dosha remedial boost (+15 if temple addresses dosha)
    ├── 3. Ishta Devata alignment (+10 if deity matches)
    ├── 4. Crowd density penalty (−5 to −20)
    │
    ▼
Sort by Karmic Suitability Score → Return top 20 recommendations
    │
    └── Each includes: recommendedTimeWindow, remedialSeva, astrologicalReason
```

---

## 5. Technology Stack Justification

| Layer | Technology | Justification |
|-------|-----------|---------------|
| **Frontend** | React 19 + TypeScript | Component model, Suspense, Server Components ready |
| **Styling** | Tailwind CSS 4 | Utility-first, JIT compilation, small bundle |
| **Bundler** | Vite 6 | HMR < 100ms, ESM-native, tree-shaking |
| **PWA** | vite-plugin-pwa | Offline capability, installable, service worker |
| **Animation** | Motion (Framer Motion) | Declarative animations, layout transitions |
| **Backend** | Node.js 20 + Express 5 | Non-blocking I/O, async/await, middleware ecosystem |
| **Auth** | JWT + bcrypt | Stateless, scalable, no session storage needed |
| **Validation** | Joi | Schema-based, detailed error messages |
| **Security** | Helmet + CORS + CSRF + Rate Limit | OWASP Top 10 coverage |
| **Database** | PostgreSQL (prod) | JSONB support, full-text search, reliability |
| **Dev Database** | JSON files + SQLite | Zero-setup development, fast iteration |
| **AI** | Google Gemini + Groq | Multi-provider failover, low latency |
| **Logging** | Pino | Structured JSON logging, low overhead |
| **Container** | Docker | Reproducible builds, consistent environments |
| **Reverse Proxy** | Nginx | SSL termination, static caching, gzip |

---

## 6. Deployment Architecture

### 6.1 Production Deployment

```
Internet → Cloudflare (CDN + DDoS)
    │
    ▼
Nginx (Reverse Proxy)
    │
    ├── /api/* → Express 5 Backend (Port 5000)
    ├── /data/* → Static JSON data files
    └── /* → React SPA (dist/)
    │
    ▼
PostgreSQL (Managed Database)
```

### 6.2 Docker Composition

```yaml
services:
  app:      # Node.js backend + static frontend
  db:       # PostgreSQL 16
  nginx:    # Reverse proxy with SSL
```

### 6.3 Environment Matrix

| Environment | Database | AI | URL |
|------------|----------|-----|-----|
| Local Dev | JSON files / SQLite | Mock / Gemini | localhost:3000 |
| Staging | PostgreSQL | Gemini | staging.dharmasetu.com |
| Production | PostgreSQL (managed) | Gemini + Groq | dharmasetu.com |

---

## 7. Cross-Cutting Concerns

### 7.1 Authentication & Authorization

- **JWT** tokens with access (15m) + refresh (7d) token pair
- **Google OAuth 2.0** one-tap sign-in
- **RBAC**: user, admin, pandit, temple_admin
- **Route guards**: `authenticate` + `authorize(['admin'])` middleware

### 7.2 Caching Strategy

| Cache Layer | Implementation | TTL |
|-------------|---------------|-----|
| In-memory API cache | `cacheService.js` (LRU) | 5 min |
| CDN static assets | Nginx `max-age: 7d` | 7 days |
| PWA data cache | Workbox `CacheFirst` | 24 hours |
| Browser `ETag` | Express `etag: true` | Conditional |

### 7.3 Internationalization (i18n)

- **3 languages**: English (EN), Hindi (HI), Telugu (TE)
- **Strategy**: Static JSON data files with language suffix (e.g., `temples.hi.json`)
- **UI strings**: Centralized in `data/i18n.ts` (~63KB covering all UI text)

### 7.4 Observability

| Pillar | Implementation |
|--------|---------------|
| Structured Logging | Pino (JSON, request correlation) |
| Metrics | Custom middleware (`/api/metrics`) — request count, latency histogram, memory |
| Distributed Tracing | `X-Trace-ID` header propagation |
| Health Checks | `/api/health` (liveness), `/api/ready` (readiness + DB check) |

---

## 8. Security Architecture

### 8.1 Security Controls Summary

| Control | Implementation |
|---------|---------------|
| Transport | HTTPS enforcement, HSTS preload |
| Headers | Helmet CSP, X-Frame-Options, X-Content-Type-Options |
| Authentication | JWT + bcrypt (cost factor 12) |
| Authorization | RBAC middleware |
| Input Validation | Joi schemas on all endpoints |
| Input Sanitization | DOMPurify + custom sanitizer |
| CSRF Protection | Double-submit cookie pattern |
| Rate Limiting | 200 req/15min (production) per IP |
| Body Size | 1MB limit on request bodies |
| Data Access | Allow-list for static data files |
| Secrets | Environment variables, never in client bundle |
| Dependencies | Regular `npm audit`, Dependabot |

### 8.2 Trust Boundaries

```
┌─────────────────────────────────────────────┐
│  UNTRUSTED: Internet / Client Browser       │
│  ↕ TLS 1.3                                  │
├─────────────────────────────────────────────┤
│  DMZ: Nginx Reverse Proxy                   │
│  ↕ Internal Network                         │
├─────────────────────────────────────────────┤
│  TRUSTED: Express API + Database            │
│  ↕ Localhost / Docker Network               │
├─────────────────────────────────────────────┤
│  HIGHLY TRUSTED: PostgreSQL                 │
└─────────────────────────────────────────────┘
```

---

## 9. Document Cross-References

| Document | Purpose |
|----------|---------|
| `01_VISION_DOCUMENT.md` | Product vision and strategy |
| `03_PRD.md` | Product feature specifications |
| `04_SRS.md` | Functional requirements and use cases |
| `06_LLD.md` | Detailed module design, class diagrams |
| `07_ERD.md` | Entity relationship diagrams |
| `08_API_SPECIFICATION.md` | API endpoint documentation |
| `10_THREAT_MODEL.md` | STRIDE threat analysis |
| `12_DEPLOYMENT_GUIDE.md` | Deployment procedures |
| `17_MONITORING_GUIDE.md` | Observability architecture |
| `19_PERFORMANCE_OPTIMIZATION.md` | Caching, code splitting, lazy loading |
| `ARCHITECTURE.md` | Current system architecture overview |