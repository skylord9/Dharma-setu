# 📊 Dharma Setu — Business Requirements Document (BRD)

**Document Version**: 1.0.0  
**Date**: August 2026  
**Status**: Approved  
**Author**: Dharma Setu Engineering  
**Classification**: Internal — Business Strategy

---

## 1. Purpose

This Business Requirements Document (BRD) defines the business needs, objectives, and justification for the Dharma Setu platform. It provides stakeholders with a clear understanding of why the platform exists, what business problems it solves, and how success will be measured.

---

## 2. Business Objectives

### 2.1 Primary Objectives

| # | Objective | Description | Timeline |
|---|---|---|---|
| BO-1 | **Digitize Temple Infrastructure** | Create a comprehensive digital directory of Indian temples with booking, crowd data, and verification | Year 1 |
| BO-2 | **Enable Trusted Remote Sevas** | Build a verified remote pooja/seva system where devotees can trust the service was performed | Year 1 |
| BO-3 | **Democratize Vedic Knowledge** | Make 160+ sacred texts searchable and accessible in multiple languages | Year 1 |
| BO-4 | **Empower Rural Temples & Pandits** | Provide digital income streams for underserved temples and traditional pandits | Year 1-2 |
| BO-5 | **Build Spiritual Community** | Create India's largest spiritual community platform with chat, posts, and shared practices | Year 1-2 |
| BO-6 | **Achieve Revenue Sustainability** | Reach ₹50 Cr annual GMV through diversified revenue streams | Year 1 |
| BO-7 | **International Expansion** | Serve the Hindu diaspora globally | Year 2-3 |

### 2.2 Strategic Alignment

Dharma Setu aligns with India's **Digital India** initiative and the broader movement to create Digital Public Infrastructure (DPI). Just as UPI transformed payments and CoWIN transformed vaccination, Dharma Setu aims to be the DPI for spiritual services.

---

## 3. Scope

### 3.1 In Scope

| Module | Business Function |
|---|---|
| **Temple Explorer** | Temple discovery, information, crowd monitoring, live darshan |
| **Darshan Booking** | Online darshan slot booking with tiered pricing |
| **Pooja Services** | Online and offline pooja booking with pandit assignment |
| **Remote Seva (Sankalpa)** | Remote pooja execution with Proof-of-Sankalpa™ verification |
| **Yatra Management** | Pilgrimage planning, booking, custom itineraries, carbon tracking |
| **Vedic Library** | Scripture catalog, reader, offline search (Dharma-AI Engine) |
| **AI Guru** | AI-powered spiritual guidance using Gemini/Groq |
| **Spiritual Practice** | Meditation zone, chanting zone, chakra sanctuary, Japa counter |
| **Dharma Mart** | E-commerce for spiritual products, AI personal shopper |
| **Community (Satsang)** | Social feed, chat rooms, pandit directory |
| **Gamification** | XP, levels, streaks, achievements, daily tasks, Divya Marga |
| **Admin Dashboard** | Content management, user management, analytics, moderation |
| **Platform Infrastructure** | Auth, i18n (EN/HI/TE), PWA, responsive design |

### 3.2 Out of Scope (Current Version)

- Payment gateway integration (placeholder booking confirmation)
- Live video streaming infrastructure for darshan
- Native mobile apps (iOS/Android) — covered by PWA
- Temple donation tax receipt automation (requires regulatory compliance)
- Real-time crowd data from IoT sensors

---

## 4. Stakeholder Analysis

### 4.1 Stakeholder Matrix

| Stakeholder | Role | Interest Level | Influence Level | Engagement Strategy |
|---|---|---|---|---|
| **Devotees** | Primary users | Very High | High | User research, feedback loops, NPS surveys |
| **Temple Administrators** | Content providers, service partners | High | High | Onboarding support, SaaS dashboard, free tier |
| **Pandits / Pujaris** | Service providers | High | Medium | Verification system, booking pipeline, training |
| **Yatra Organizers** | Business partners | Medium | Medium | API integration, commission structure |
| **Product Vendors** | Dharma Mart sellers | Medium | Low | Seller portal, quality certification |
| **Regulatory Bodies** | Compliance oversight | Low | Very High | Legal counsel, proactive compliance |
| **Investors** | Funding partners | High | High | Quarterly reports, KPI dashboards |
| **Engineering Team** | Platform builders | High | High | Sprint planning, architecture decisions |

### 4.2 RACI Matrix

| Activity | Product Owner | Engineering | Temple Partners | Legal |
|---|---|---|---|---|
| Feature prioritization | **R/A** | C | I | I |
| Technical architecture | C | **R/A** | I | I |
| Temple onboarding | **R** | C | **A** | I |
| Regulatory compliance | C | I | I | **R/A** |
| Content moderation | **A** | R | C | C |
| Revenue targets | **R/A** | I | C | I |

---

## 5. Business Requirements

### 5.1 User Management

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| BR-U01 | Users can register with email/password | P0 | Minimum 8-char password, email validation |
| BR-U02 | Users can login via Google OAuth 2.0 | P0 | One-tap Google Sign-In |
| BR-U03 | Role-based access: devotee, admin, pandit, temple_admin | P0 | Role-gated routes and UI |
| BR-U04 | User profiles with avatar, bio, spiritual stats | P1 | Editable profile page |
| BR-U05 | Social features: follow/unfollow users | P1 | Follower/following counts |
| BR-U06 | JWT-based session management with refresh tokens | P0 | Token refresh without re-login |

### 5.2 Temple & Darshan

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| BR-T01 | Searchable temple directory with filters | P0 | Search by name, deity, location, crowd level |
| BR-T02 | Temple detail pages with history, timings, crowd data | P0 | All temple metadata displayed |
| BR-T03 | Community temple submission with admin approval | P1 | Submit → Admin Review → Approve/Reject flow |
| BR-T04 | Darshan booking with tiered pricing | P0 | Select date, time slot, tier → confirmation |
| BR-T05 | Live darshan video links | P2 | Embedded video player |
| BR-T06 | VR darshan experience | P2 | 360° virtual tour interface |
| BR-T07 | Temple verification badges | P1 | Verified/Pending/Community status display |
| BR-T08 | Crowd level indicators (Low/Medium/High/Very High) | P1 | Real-time crowd display on cards |

### 5.3 Pooja & Seva Services

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| BR-P01 | Browse poojas with filtering by type, deity, temple | P0 | Pooja catalog with search |
| BR-P02 | Book pooja with date, time slot, and pandit selection | P0 | Complete booking flow with confirmation |
| BR-P03 | Remote Seva (Sankalpa) ordering system | P0 | Full sankalpa form with personal details |
| BR-P04 | Proof-of-Sankalpa™ verification | P0 | Trust score display, certificate hash |
| BR-P05 | Sankalpa status tracking pipeline | P1 | Status: Pending → Accepted → InProgress → Completed → ProofUploaded → PrasadShipped → Delivered |
| BR-P06 | Temple-specific poojas management | P1 | Associate poojas with specific temples |

### 5.4 Yatra (Pilgrimages)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| BR-Y01 | Browse curated yatra packages with tiers | P0 | Package listing with pricing |
| BR-Y02 | Custom yatra planner with itinerary builder | P1 | Drag-and-drop temple itinerary, budget estimation |
| BR-Y03 | KarmicPath™ personalized recommendations | P1 | Astro-based temple scoring |
| BR-Y04 | Yatra booking with accommodation, food, transport options | P0 | Multi-option booking form |
| BR-Y05 | Carbon footprint tracking for eco-conscious travel | P2 | CO2 estimate per yatra |
| BR-Y06 | Jyotirlinga and state-wise sanctuary views | P1 | Interactive exploration maps |

### 5.5 Knowledge & AI

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| BR-K01 | Vedic scripture library with reader | P0 | Book catalog, chapter/verse reader |
| BR-K02 | Offline scripture search (Dharma-AI Engine) | P1 | TF-IDF + fuzzy search, zero API dependency |
| BR-K03 | AI Guru for spiritual guidance | P0 | Conversational AI with context awareness |
| BR-K04 | AI Scripture Query — explain verses | P1 | Verse-level AI explanation |
| BR-K05 | Sloka of the Day widget | P1 | Daily rotating verse with translation |
| BR-K06 | Knowledge Hub with historical content | P2 | Curated articles and facts |

### 5.6 Community & Social

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| BR-C01 | Satsang community feed (posts, likes, comments) | P1 | Social feed with media uploads |
| BR-C02 | Chat rooms with real-time messaging | P1 | Multiple themed rooms, real-time updates |
| BR-C03 | Pandit directory with search and booking | P1 | Pandit profiles, availability, booking |
| BR-C04 | Community pandit registration with verification | P2 | Submit → Admin Verify flow |

### 5.7 Gamification & Engagement

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| BR-G01 | XP and leveling system | P1 | XP accrual from all spiritual activities |
| BR-G02 | Daily streak tracking | P1 | Consecutive day counter with rewards |
| BR-G03 | Daily Sadhana tasks | P1 | 5 daily tasks (meditate, seva, shloka, darshan, chant) |
| BR-G04 | Achievement badges | P2 | Unlock-based badge system |
| BR-G05 | Dharma Coins economy | P2 | Virtual currency for engagement rewards |
| BR-G06 | Divya Marga personalized growth pathway | P2 | Multi-phase spiritual journey tracker |

### 5.8 E-Commerce (Dharma Mart)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| BR-M01 | Product catalog with categories | P1 | Browse and search products |
| BR-M02 | AI Personal Shopper recommendations | P2 | AI-powered product suggestions |
| BR-M03 | Satvik Trace (product origin verification) | P2 | Source and certification display |
| BR-M04 | Product admin management | P1 | CRUD operations for products |

### 5.9 Platform & Infrastructure

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| BR-I01 | Multi-language support (EN, HI, TE) | P0 | Full UI translation with content fallback |
| BR-I02 | Progressive Web App (PWA) | P1 | Installable, offline-capable |
| BR-I03 | Responsive design (mobile-first) | P0 | Usable on all screen sizes |
| BR-I04 | Admin dashboard with analytics | P1 | User stats, booking stats, content management |
| BR-I05 | Rate limiting and security hardening | P0 | 200 req/15min production limit |
| BR-I06 | Panchang widget with auspicious timings | P2 | Daily Hindu calendar |
| BR-I07 | Festival calendar | P1 | Upcoming festivals with notifications |

---

## 6. Revenue Model (Detailed)

### 6.1 Revenue Streams

```
┌─────────────────────────────────────────────────────────────┐
│                    DHARMA SETU REVENUE                       │
├─────────────────┬──────────────┬─────────────┬──────────────┤
│  TRANSACTIONS   │   COMMERCE   │  SERVICES   │  PREMIUM     │
│                 │              │             │              │
│ • Darshan 5%    │ • Mart 15-   │ • Temple    │ • Ad-free    │
│ • Pooja 10%     │   25% margin │   SaaS      │ • VR Darshan │
│ • Yatra 8%      │ • AI Shopper │ • Pandit    │ • Advanced   │
│ • Sankalpa 12%  │   upsell     │   Premium   │   KarmicPath │
│ • Pandit 10%    │              │   Listing   │ • Exclusive  │
│                 │              │             │   Content    │
└─────────────────┴──────────────┴─────────────┴──────────────┘
```

### 6.2 Revenue Projections (Conservative)

| Metric | Year 1 | Year 2 | Year 3 |
|---|---|---|---|
| MAU | 500K | 2M | 5M |
| Bookings/Month | 50K | 200K | 500K |
| Avg Booking Value | ₹500 | ₹600 | ₹700 |
| Booking GMV | ₹300 Cr | ₹1,440 Cr | ₹4,200 Cr |
| Commission Revenue | ₹24 Cr | ₹115 Cr | ₹336 Cr |
| Mart Revenue | ₹5 Cr | ₹20 Cr | ₹60 Cr |
| SaaS Revenue | ₹2 Cr | ₹10 Cr | ₹30 Cr |
| Premium Revenue | ₹1 Cr | ₹8 Cr | ₹25 Cr |
| **Total Revenue** | **₹32 Cr** | **₹153 Cr** | **₹451 Cr** |

---

## 7. Business Constraints

| Constraint | Description | Impact |
|---|---|---|
| **Religious Sensitivity** | Content must be accurate and respectful; no room for error | Requires expert advisory, strict review |
| **Payment Regulations** | RBI guidelines for payment aggregation | Must partner with licensed PA/PG |
| **Data Localization** | Personal data must be stored in India (DPDP Act) | India-hosted infrastructure |
| **Temple Permissions** | Some temples may resist digital integration | Requires temple-by-temple outreach |
| **Seasonal Load** | Festival periods (Navratri, Diwali, Maha Shivaratri) create 10-50x traffic spikes | Auto-scaling architecture required |
| **Content Licensing** | Sacred texts may have publisher restrictions on specific translations | Use public domain / original translations |

---

## 8. Business Process Flows

### 8.1 Booking Flow

```mermaid
graph LR
    A[Devotee Browses] --> B[Select Service]
    B --> C{Service Type}
    C -->|Darshan| D[Select Temple → Tier → Date → Time]
    C -->|Pooja| E[Select Pooja → Temple/Online → Pandit → Date]
    C -->|Yatra| F[Select Package → Tier → Dates → Travellers]
    C -->|Sankalpa| G[Select Seva → Personal Details → Pandit → Date]
    D --> H[Booking Confirmation]
    E --> H
    F --> H
    G --> I[Sankalpa Pipeline]
    I --> J[Pandit Accepts]
    J --> K[Seva Executed + Proof Uploaded]
    K --> L[Proof-of-Sankalpa™ Verification]
    L --> M[Prasad Shipped + Tracking]
```

### 8.2 Content Moderation Flow

```mermaid
graph TD
    A[Community Submission] --> B{Content Type}
    B -->|Temple| C[Pending Temples Queue]
    B -->|Pandit| D[Pending Pandits Queue]
    B -->|Post| E[Satsang Feed]
    C --> F[Admin Reviews]
    D --> F
    F --> G{Decision}
    G -->|Approve| H[Published to Platform]
    G -->|Reject| I[Rejection Notification]
    E --> J[Community Moderation + Reporting]
```

---

## 9. Assumptions

1. Initial launch targets **English, Hindi, and Telugu** markets; other languages will follow
2. Temple data will be seeded manually and crowdsourced; no existing API provides comprehensive data
3. Payment integration will be implemented as a Phase 2 feature with a licensed payment partner
4. The platform will operate as a **marketplace** model, not holding inventory
5. AI features depend on **Google Gemini** and **Groq** API availability and pricing
6. Rural temples will be onboarded through a field operations team
7. The PWA experience will be the primary distribution channel until native apps are built

---

## 10. Dependencies

| Dependency | Type | Status |
|---|---|---|
| Google Gemini API | External Service | Active |
| Groq API | External Service (Fallback) | Active |
| Google OAuth 2.0 | Authentication | Active |
| PostgreSQL | Database | Active |
| Node.js 20+ | Runtime | Active |
| Docker | Deployment | Active |
| Payment Gateway (TBD) | External Service | Planned |
| CDN Provider (TBD) | Infrastructure | Planned |

---

## 11. Glossary

| Term | Definition |
|---|---|
| **Darshan** | Sacred viewing/audience with a deity at a temple |
| **Pooja** | Hindu worship ritual/ceremony |
| **Seva** | Selfless service, often temple-related |
| **Sankalpa** | Formal spiritual intention/vow made before a ritual |
| **Yatra** | Pilgrimage to sacred places |
| **Pandit / Pujari** | Hindu priest who performs rituals |
| **Gotra** | Clan lineage in Hindu tradition, used in rituals |
| **Nakshatra** | Lunar mansion in Vedic astrology (27 total) |
| **Rashi** | Zodiac sign in Vedic astrology |
| **Satsang** | Spiritual gathering / community |
| **Panchang** | Hindu almanac with auspicious timings |
| **Japa** | Repetitive chanting of mantras |
| **Sadhana** | Spiritual practice/discipline |
| **Dharma** | Righteous duty / cosmic order |
| **DPI** | Digital Public Infrastructure |

---

## 12. Document Cross-References

| Document | Relevance |
|---|---|
| [01_VISION_DOCUMENT.md](./01_VISION_DOCUMENT.md) | Strategic vision and goals |
| [03_PRD.md](./03_PRD.md) | Detailed product requirements |
| [04_SRS.md](./04_SRS.md) | Software requirements |
| [08_API_SPECIFICATION.md](./08_API_SPECIFICATION.md) | Technical API contract |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
