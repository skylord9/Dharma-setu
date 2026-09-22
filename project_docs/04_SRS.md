# 📐 Dharma Setu — Software Requirements Specification (SRS)

**Document Version**: 1.0.0  
**Date**: August 2026  
**Status**: Approved  
**Author**: Dharma Setu Engineering  
**Classification**: Internal — Engineering  
**IEEE Standard**: IEEE 830-1998 (adapted)

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the complete functional and non-functional requirements for the Dharma Setu platform. It serves as the contract between product and engineering, translating business and product requirements into precise software specifications.

### 1.2 Scope

Dharma Setu is a fullstack web application consisting of:
- **Frontend**: React 19 SPA with TypeScript, Tailwind CSS 4, and Framer Motion
- **Backend**: Express 5 REST API on Node.js 20+
- **Database**: Dual-driver system (JSON file for development, PostgreSQL for production)
- **AI Integration**: Google Gemini API (primary), Groq SDK (fallback)

### 1.3 Definitions & Acronyms

| Term | Definition |
|---|---|
| SPA | Single Page Application |
| JWT | JSON Web Token |
| PWA | Progressive Web App |
| CORS | Cross-Origin Resource Sharing |
| CSP | Content Security Policy |
| i18n | Internationalization |
| RBAC | Role-Based Access Control |
| DPI | Digital Public Infrastructure |

---

## 2. Overall Description

### 2.1 Product Perspective

Dharma Setu is a standalone web application with no external system dependencies beyond AI provider APIs. It operates as a self-contained platform with its own authentication, data storage, and content management.

### 2.2 System Context Diagram

```mermaid
graph TB
    subgraph External["External Systems"]
        GeminiAPI["Google Gemini API"]
        GroqAPI["Groq API"]
        GoogleAuth["Google OAuth 2.0"]
    end
    
    subgraph DharmaSetu["Dharma Setu Platform"]
        Frontend["React 19 SPA"]
        Backend["Express 5 API"]
        DB["PostgreSQL / JSON"]
    end
    
    subgraph Users["Users"]
        Devotee["Devotee"]
        Admin["Admin"]
        Pandit["Pandit"]
    end
    
    Devotee -->|HTTPS| Frontend
    Admin -->|HTTPS| Frontend
    Pandit -->|HTTPS| Frontend
    Frontend -->|REST API + JWT| Backend
    Backend -->|SQL/JSON| DB
    Backend -->|SDK| GeminiAPI
    Backend -->|SDK| GroqAPI
    Backend -->|Token Verify| GoogleAuth
```

### 2.3 User Classes

| Role | Permissions |
|---|---|
| `user` (devotee) | Browse, book, post, chat, read, meditate, chant |
| `admin` | All user permissions + CRUD all entities + view analytics + moderation |
| `pandit` | All user permissions + manage own bookings + update seva status |
| `temple_admin` | All user permissions + manage own temple + manage temple poojas |

### 2.4 Operating Environment

| Component | Specification |
|---|---|
| **Server Runtime** | Node.js ≥ 20.0.0 |
| **Database** | PostgreSQL 14+ (production) / JSON files (development) |
| **Client Browsers** | Chrome 90+, Safari 15+, Firefox 90+, Edge 90+ |
| **Client Devices** | Desktop, tablet, mobile (responsive) |
| **Deployment** | Docker container on any Linux/cloud host |

---

## 3. Functional Requirements

### 3.1 FR-AUTH: Authentication & Authorization

| ID | Requirement | Input | Output | Validation |
|---|---|---|---|---|
| FR-AUTH-01 | User registration | `{name, email, password, phone?}` | `{user, token, refreshToken}` | Email unique, password ≥ 8 chars |
| FR-AUTH-02 | User login | `{email, password}` | `{user, token, refreshToken}` | bcrypt password verification |
| FR-AUTH-03 | Google OAuth login | `{credential}` | `{user, token, refreshToken}` | Google ID token verification via `google-auth-library` |
| FR-AUTH-04 | Token verification | `Authorization: Bearer <token>` | `{user}` | JWT signature validation |
| FR-AUTH-05 | Token refresh | `{refreshToken}` | `{token, refreshToken}` | Refresh token JWT verification with `JWT_REFRESH_SECRET` |
| FR-AUTH-06 | Rate limiting on auth | N/A | 429 after 10 attempts | 10 per 15 minutes per IP, skip successful |

### 3.2 FR-TEMPLE: Temple Management

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-TEMPLE-01 | List all temples | GET | `/api/temples` | None |
| FR-TEMPLE-02 | Get temple by ID | GET | `/api/temples/:id` | None |
| FR-TEMPLE-03 | Search temples | GET | `/api/temples/search?q=` | None |
| FR-TEMPLE-04 | Submit new temple | POST | `/api/admin/temples` | Admin |
| FR-TEMPLE-05 | Update temple | PUT | `/api/admin/temples/:id` | Admin |
| FR-TEMPLE-06 | Delete temple | DELETE | `/api/admin/temples/:id` | Admin |
| FR-TEMPLE-07 | Submit pending temple | POST | `/api/temples/submit` | User |
| FR-TEMPLE-08 | List pending temples | GET | `/api/admin/pending-temples` | Admin |
| FR-TEMPLE-09 | Approve/reject pending | PATCH | `/api/admin/pending-temples/:id` | Admin |

### 3.3 FR-POOJA: Pooja Services

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-POOJA-01 | List all poojas | GET | `/api/poojas` | None |
| FR-POOJA-02 | Get pooja by ID | GET | `/api/poojas/:id` | None |
| FR-POOJA-03 | CRUD poojas | POST/PUT/DELETE | `/api/admin/poojas/:id?` | Admin |
| FR-POOJA-04 | Manage temple-pooja associations | POST | `/api/admin/temple-poojas` | Admin |

### 3.4 FR-BOOKING: Booking System

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-BOOK-01 | Create booking | POST | `/api/bookings` | User |
| FR-BOOK-02 | Get user bookings | GET | `/api/bookings` | User |
| FR-BOOK-03 | Cancel booking | PATCH | `/api/bookings/:id/cancel` | User |
| FR-BOOK-04 | Get all bookings (admin) | GET | `/api/admin/bookings` | Admin |

**Booking Types**: `darshan`, `pooja`, `yatra`, `custom_yatra`, `pandit`, `donation`, `mart`

**Booking Data Schema**:
```
{
  type: string,         // booking type
  userId: number,       // authenticated user
  itemId: number,       // service/item ID
  itemName: string,     // display name
  cost: number,         // total cost
  bookingDate: string,  // ISO date
  timeSlot: string,     // time slot
  details: object       // type-specific details
}
```

### 3.5 FR-SANKALPA: Remote Seva System

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-SANK-01 | Create sankalpa order | POST | `/api/sankalpas` | User |
| FR-SANK-02 | List user sankalpas | GET | `/api/sankalpas` | User |
| FR-SANK-03 | Get sankalpa by ID | GET | `/api/sankalpas/:id` | User |
| FR-SANK-04 | Update sankalpa status | PATCH | `/api/sankalpas/:id/status` | Pandit/Admin |
| FR-SANK-05 | Upload proof video | POST | `/api/sankalpas/:id/proof` | Pandit |
| FR-SANK-06 | Verify Proof-of-Sankalpa | POST | `/api/sankalpas/:id/verify` | System |

**Sankalpa Status Pipeline**: `Pending → Accepted → InProgress → Completed → ProofUploaded → PrasadShipped → Delivered`

### 3.6 FR-YATRA: Pilgrimage Management

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-YATRA-01 | List all yatras | GET | `/api/yatras` | None |
| FR-YATRA-02 | Get yatra by ID | GET | `/api/yatras/:id` | None |
| FR-YATRA-03 | CRUD yatras | POST/PUT/DELETE | `/api/admin/yatras/:id?` | Admin |

### 3.7 FR-BOOK: Scripture Library

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-LIB-01 | List all books | GET | `/api/books` | None |
| FR-LIB-02 | Get book content | GET | `/api/books/:key/content` | None |
| FR-LIB-03 | CRUD books | POST/PUT/DELETE | `/api/admin/books/:id?` | Admin |

### 3.8 FR-AI: AI Integration

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-AI-01 | AI Guru chat | POST | `/api/ai/chat` | User |
| FR-AI-02 | Scripture explanation | POST | `/api/ai/explain` | User |
| FR-AI-03 | AI Shopping recommendations | POST | `/api/ai/shop` | User |

**AI Providers**: Primary: Google Gemini (`@google/genai`), Fallback: Groq (`groq-sdk`)

### 3.9 FR-CHAT: Satsang Chat System

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-CHAT-01 | List chat rooms | GET | `/api/chats/rooms` | None |
| FR-CHAT-02 | Get room messages | GET | `/api/chats/rooms/:id/messages` | User |
| FR-CHAT-03 | Send message | POST | `/api/chats/rooms/:id/messages` | User |
| FR-CHAT-04 | Get online users | GET | `/api/chats/online` | User |

### 3.10 FR-POST: Community Posts

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-POST-01 | List all posts | GET | `/api/posts` | None |
| FR-POST-02 | Create post | POST | `/api/posts` | User |
| FR-POST-03 | Like/unlike post | POST | `/api/posts/:id/like` | User |
| FR-POST-04 | Comment on post | POST | `/api/posts/:id/comment` | User |

### 3.11 FR-USER: User Management

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-USER-01 | Get current user profile | GET | `/api/users/me` | User |
| FR-USER-02 | Update profile | PUT | `/api/users/me` | User |
| FR-USER-03 | Follow/unfollow user | POST | `/api/users/:id/follow` | User |
| FR-USER-04 | Get user preferences | GET | `/api/users/me/preferences` | User |
| FR-USER-05 | Update preferences | PUT | `/api/users/me/preferences` | User |
| FR-USER-06 | Delete account | DELETE | `/api/users/me` | User |

### 3.12 FR-GROWTH: Spiritual Growth

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-GROW-01 | Get growth data | GET | `/api/growth` | User |
| FR-GROW-02 | Complete daily task | POST | `/api/growth/task` | User |
| FR-GROW-03 | Get lifetime stats | GET | `/api/growth/stats` | User |

### 3.13 FR-ADMIN: Administration

| ID | Requirement | Method | Endpoint | Auth |
|---|---|---|---|---|
| FR-ADM-01 | Dashboard analytics | GET | `/api/admin/stats` | Admin |
| FR-ADM-02 | Activity log | GET | `/api/admin/activity` | Admin |
| FR-ADM-03 | User management | GET/PUT/DELETE | `/api/admin/users/:id?` | Admin |
| FR-ADM-04 | Content CRUD (all entities) | Various | `/api/admin/*` | Admin |

---

## 4. Non-Functional Requirements

### 4.1 NFR-PERF: Performance

| ID | Requirement | Metric | Target |
|---|---|---|---|
| NFR-PERF-01 | API response time | p95 latency | < 500ms |
| NFR-PERF-02 | Frontend initial load (LCP) | Lighthouse score | < 2.5s on 4G |
| NFR-PERF-03 | Frontend interactivity (INP) | Interaction to Next Paint | < 200ms |
| NFR-PERF-04 | Search response time | Query to results | < 300ms |
| NFR-PERF-05 | AI response time | First token | < 2s |
| NFR-PERF-06 | Static asset caching | Cache-Control header | 7 days production |
| NFR-PERF-07 | Response compression | gzip/brotli | All responses compressed |
| NFR-PERF-08 | Route-level code splitting | React.lazy | All routes lazy-loaded |

### 4.2 NFR-SEC: Security

| ID | Requirement | Implementation |
|---|---|---|
| NFR-SEC-01 | Password hashing | bcrypt with default salt rounds |
| NFR-SEC-02 | JWT token signing | `JWT_SECRET` for access, `JWT_REFRESH_SECRET` for refresh |
| NFR-SEC-03 | HTTPS enforcement | 301 redirect in production |
| NFR-SEC-04 | HTTP security headers | Helmet middleware (HSTS, X-Frame-Options, etc.) |
| NFR-SEC-05 | CORS restriction | Whitelist of allowed origins |
| NFR-SEC-06 | Rate limiting | 200 req/15min production, 500 dev |
| NFR-SEC-07 | Auth endpoint rate limiting | 10 req/15min with skip on success |
| NFR-SEC-08 | Input sanitization | DOMPurify on frontend, Joi validation on backend |
| NFR-SEC-09 | Body size limits | 1MB max for JSON and URL-encoded |
| NFR-SEC-10 | Static file access control | Allow-list for public data files |
| NFR-SEC-11 | XSS prevention | DOMPurify for user-generated content |
| NFR-SEC-12 | SQL injection prevention | Parameterized queries in PostgreSQL driver |

### 4.3 NFR-REL: Reliability

| ID | Requirement | Implementation |
|---|---|---|
| NFR-REL-01 | Health check endpoint | `GET /api/health` (liveness) |
| NFR-REL-02 | Readiness probe | `GET /api/ready` (database connectivity) |
| NFR-REL-03 | Graceful shutdown | SIGTERM/SIGINT handlers with 10s timeout |
| NFR-REL-04 | Database driver fallback | Auto-detect: PostgreSQL → JSON file driver |
| NFR-REL-05 | AI provider fallback | Gemini primary → Groq fallback |
| NFR-REL-06 | Error boundary | React ErrorBoundary for frontend crash recovery |
| NFR-REL-07 | Global error handler | Express middleware maps error types to HTTP codes |
| NFR-REL-08 | Structured logging | Pino logger with severity levels |

### 4.4 NFR-SCALE: Scalability

| ID | Requirement | Target |
|---|---|---|
| NFR-SCALE-01 | Concurrent users | 100,000 during peak (festival periods) |
| NFR-SCALE-02 | Database connections | Configurable pool (PG_POOL_MAX, timeouts) |
| NFR-SCALE-03 | Horizontal scaling | Stateless backend design (no server-side sessions) |
| NFR-SCALE-04 | Frontend caching | DataCache service with TTL-based invalidation |

### 4.5 NFR-I18N: Internationalization

| ID | Requirement | Implementation |
|---|---|---|
| NFR-I18N-01 | Supported languages | English (en), Hindi (hi), Telugu (te) |
| NFR-I18N-02 | Content translation strategy | JSON merge: base EN + language overlay |
| NFR-I18N-03 | UI label translations | I18nContent interface with 150+ keys |
| NFR-I18N-04 | Fallback behavior | If translation missing, display English |
| NFR-I18N-05 | BOM handling | UTF-8 BOM detection and stripping for JSON files |

### 4.6 NFR-USABILITY: Usability

| ID | Requirement | Implementation |
|---|---|---|
| NFR-USE-01 | Responsive design | Mobile-first, all screen sizes |
| NFR-USE-02 | PWA installable | Service worker, web manifest |
| NFR-USE-03 | Smooth animations | Framer Motion (motion library) |
| NFR-USE-04 | Loading states | Skeleton components for async content |
| NFR-USE-05 | Error states | User-friendly error messages with retry options |
| NFR-USE-06 | Toast notifications | Non-intrusive feedback for actions |
| NFR-USE-07 | Cookie consent | GDPR-compliant cookie consent banner |
| NFR-USE-08 | Network status | Offline indicator banner |
| NFR-USE-09 | Command palette | Keyboard shortcut (Cmd/Ctrl+K) for power users |

### 4.7 NFR-DEPLOY: Deployment

| ID | Requirement | Implementation |
|---|---|---|
| NFR-DEP-01 | Container support | Multi-stage Dockerfile (build + runtime) |
| NFR-DEP-02 | Environment config | `.env` file with validation at startup |
| NFR-DEP-03 | Database migrations | Idempotent SQL schema with `npm run db:migrate` |
| NFR-DEP-04 | Data seeding | JSON → PostgreSQL import with `npm run db:seed` |
| NFR-DEP-05 | Docker healthcheck | HTTP check against `/api/ready` every 30s |
| NFR-DEP-06 | Non-root container | `app` user with restricted permissions |

---

## 5. Interface Requirements

### 5.1 API Response Format

All API responses follow a standardized format:

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation description",
  "timestamp": "2026-08-05T04:30:00.000Z"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message",
  "details": [ ... ],
  "timestamp": "2026-08-05T04:30:00.000Z"
}
```

### 5.2 Error Code Mapping

| Error Class | HTTP Status | Usage |
|---|---|---|
| `ValidationError` | 400 | Invalid input, failed Joi validation |
| `AuthenticationError` | 401 | Missing/invalid JWT, expired token |
| `AuthorizationError` | 403 | Insufficient role permissions |
| `NotFoundError` | 404 | Resource doesn't exist |
| `ConflictError` | 409 | Duplicate resource (e.g., email exists) |
| `RateLimitError` | 429 | Too many requests |
| `AppError` | Custom | General application errors |

### 5.3 Frontend-Backend Interface

| Frontend Layer | Purpose | Backend Counterpart |
|---|---|---|
| `apiService.ts` | HTTP client, data fetching | Route handlers |
| `httpClient.ts` | Base HTTP client with retry logic | Express middleware |
| `dataCache.ts` | Client-side cache with TTL | Static data files |
| `aiService.ts` | AI integration (Gemini/Groq) | AI route handlers |

---

## 6. Data Requirements

### 6.1 Data Entities

| Entity | Primary Key | Key Fields | Relationships |
|---|---|---|---|
| `users` | `id` | email (unique), role, auth_provider | → bookings, posts, sankalpas, growth |
| `temples` | `id` | name, location, deity, crowd_level | → poojas, bookings, history |
| `poojas` | `id` | name, cost, service_type, temple_ids (JSON) | → temples, bookings |
| `yatras` | `id` | name, tiers (JSON), duration_days | → bookings |
| `bookings` | `id` | user_id, type, item_id, status | → users |
| `sankalpas` | `id` | sankalpa_uid (unique), user_id, status | → users, remote_sevas, pandits |
| `posts` | `id` | user_id, caption, likes (JSON) | → users |
| `chat_rooms` | `id` | name, type, category | → satsang_messages |
| `satsang_messages` | `id` | room_id, user_id, text | → chat_rooms, users |
| `books` | `id` | name, content_key, category | → book_chapters |
| `pandits` | `id` | name, specialization, status | → sankalpas |
| `products` | `id` | name, price, category | → bookings (mart) |
| `spiritual_growth` | `id` | user_id (unique), xp, level, streak | → users |

### 6.2 Data Storage Strategy

| Environment | Storage | Driver |
|---|---|---|
| Development | JSON files in `backend/database/` | `jsonDriver.js` |
| Production | PostgreSQL database | `pgDriver.js` |
| Alternative | Turso (LibSQL) | `tursoDriver.js` |
| Alternative | SQLite | `sqliteDriver.js` |

All drivers expose the same API: `db.read()`, `db.find()`, `db.insert()`, `db.update()`, `db.delete()`

---

## 7. Constraints

| Constraint | Description |
|---|---|
| **No payment gateway** | Current version uses booking confirmation without actual payment processing |
| **No real-time WebSocket** | Chat uses HTTP polling, not WebSocket |
| **No native mobile apps** | PWA only; native apps planned for v2.0 |
| **AI API dependency** | AI features require active Gemini/Groq API keys and internet |
| **Single-region** | No multi-region or CDN in current deployment architecture |

---

## 8. Assumptions

1. Users have a modern browser with JavaScript enabled
2. AI API keys have sufficient quota for expected usage
3. PostgreSQL is available and configured for production deployments
4. The server has outbound internet access for AI API calls
5. Temple and content data is seeded before first production deployment

---

## 9. Document Cross-References

| Document | Relevance |
|---|---|
| [03_PRD.md](./03_PRD.md) | Product requirements and user stories |
| [05_HLD.md](./05_HLD.md) | High-level architecture design |
| [06_LLD.md](./06_LLD.md) | Low-level design details |
| [07_ERD.md](./07_ERD.md) | Database entity relationships |
| [08_API_SPECIFICATION.md](./08_API_SPECIFICATION.md) | Complete API contract |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
