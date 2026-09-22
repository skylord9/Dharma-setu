# 📋 Dharma Setu — Product Requirements Document (PRD)

**Document Version**: 1.0.0  
**Date**: August 2026  
**Status**: Approved  
**Author**: Dharma Setu Engineering  
**Classification**: Internal — Product

---

## 1. Overview

This PRD defines the detailed product requirements for Dharma Setu v1.0. It translates the business requirements from the [BRD](./02_BRD.md) into actionable feature specifications, user stories, and acceptance criteria organized by product module.

---

## 2. Product Modules

Dharma Setu is organized into **8 core modules** and **1 admin module**:

```
┌──────────────────────────────────────────────────────────┐
│                     DHARMA SETU v1.0                      │
├───────────────┬──────────────┬───────────────┬────────────┤
│  🛕 Temple &   │ 📖 Sacred     │ 🧘 Spiritual   │ 🚌 Yatra    │
│    Darshan     │   Knowledge  │   Practice    │            │
├───────────────┼──────────────┼───────────────┼────────────┤
│  🛒 Dharma     │ 👥 Community  │ 🎮 Gamification│ 🌐 Platform │
│    Mart        │   (Satsang)  │              │            │
├───────────────┴──────────────┴───────────────┴────────────┤
│                   🔧 Admin Dashboard                       │
└──────────────────────────────────────────────────────────┘
```

---

## 3. Module 1: Temple & Darshan 🛕

### 3.1 Temple Explorer

**Description**: Comprehensive temple discovery interface allowing devotees to browse, search, and explore temples across India.

#### User Stories

| ID | Story | Priority |
|---|---|---|
| US-T01 | As a devotee, I want to browse temples on a home page carousel so I can discover featured temples | P0 |
| US-T02 | As a devotee, I want to search temples by name, deity, or location so I can find specific temples | P0 |
| US-T03 | As a devotee, I want to filter temples by crowd level so I can plan visits when it's less crowded | P1 |
| US-T04 | As a devotee, I want to see a temple's detailed page with history, timings, and crowd data | P0 |
| US-T05 | As a devotee, I want to see nearby temples based on my GPS location | P1 |
| US-T06 | As a devotee, I want to view temples on an interactive map | P2 |
| US-T07 | As a devotee, I want to see crowd level alerts before visiting a temple | P1 |
| US-T08 | As a devotee, I want to view temple verification badges (Verified/Pending/Community) | P1 |
| US-T09 | As a user, I want to submit a new temple for admin approval | P1 |

#### Acceptance Criteria

- Temple cards display: image, name, location, deity, crowd level, verification status
- Search returns results with fuzzy matching within 200ms
- Nearby temples calculated using Haversine distance formula from user's GPS
- Temple detail page shows: sthalaPurana, historical attacks, darshan timings, estimated cost/days
- State Sanctuary view groups temples by Indian state
- Jyotirlinga View shows all 12 sacred Jyotirlingas

### 3.2 Darshan Booking

**Description**: Online booking system for scheduling darshan visits with tiered pricing.

#### User Stories

| ID | Story | Priority |
|---|---|---|
| US-D01 | As a devotee, I want to book a darshan by selecting temple, date, time slot, and tier | P0 |
| US-D02 | As a devotee, I want to see available tiers (General/VIP/Premium) with pricing | P0 |
| US-D03 | As a devotee, I want to receive a booking confirmation with details | P0 |
| US-D04 | As a devotee, I want to view my booking history | P0 |
| US-D05 | As a devotee, I want to cancel a booking and see it reflected in history | P1 |

### 3.3 Live & VR Darshan

| ID | Story | Priority |
|---|---|---|
| US-V01 | As a devotee, I want to watch live darshan streams from temples | P2 |
| US-V02 | As a devotee, I want to experience VR darshan of temples from home | P2 |

---

## 4. Module 2: Sacred Knowledge 📖

### 4.1 Vedic Library

| ID | Story | Priority |
|---|---|---|
| US-K01 | As a seeker, I want to browse a catalog of sacred texts (Vedas, Gita, Upanishads, etc.) | P0 |
| US-K02 | As a seeker, I want to read books chapter-by-chapter with Sanskrit and English translation | P0 |
| US-K03 | As a seeker, I want to search across all scriptures offline using fuzzy keyword matching | P1 |
| US-K04 | As a seeker, I want the search to understand synonyms (e.g., "liberation" → moksha, mukti, kaivalya) | P1 |

#### Acceptance Criteria

- Book reader displays: chapter title, verse number, Sanskrit text, English translation
- Dharma-AI offline search uses TF-IDF with Levenshtein distance fuzzy matching
- 80+ synonym expansions map English concepts to Vedic terms
- Search works entirely offline (zero API calls)

### 4.2 AI Guru

| ID | Story | Priority |
|---|---|---|
| US-A01 | As a seeker, I want to ask spiritual questions and get AI-powered answers | P0 |
| US-A02 | As a seeker, I want the AI to cite relevant scriptures in its responses | P1 |
| US-A03 | As a seeker, I want to ask AI to explain specific scripture verses | P1 |
| US-A04 | As a seeker, I want suggested questions to get started | P1 |
| US-A05 | As a seeker, I want to save AI insights for later reference | P1 |

#### Acceptance Criteria

- AI Guru uses Google Gemini with Groq as fallback
- Responses are contextual and respectful of Dharmic traditions
- Chat history persisted per user
- Scripture explanations include Sanskrit text, translation, and commentary

### 4.3 Sloka of the Day

| ID | Story | Priority |
|---|---|---|
| US-S01 | As a devotee, I want to see a daily rotating verse with translation and meaning | P1 |
| US-S02 | As a devotee, I want to listen to the sloka being recited (TTS) | P2 |

---

## 5. Module 3: Spiritual Practice 🧘

### 5.1 Meditation Zone

| ID | Story | Priority |
|---|---|---|
| US-M01 | As a practitioner, I want guided meditation sessions with timers | P1 |
| US-M02 | As a practitioner, I want ambient soundscapes (rain, temple bells, nature) | P1 |
| US-M03 | As a practitioner, I want to track my meditation duration and streaks | P1 |

### 5.2 Chanting Zone (Japa Sadhana)

| ID | Story | Priority |
|---|---|---|
| US-J01 | As a devotee, I want to browse mantras categorized by deity | P1 |
| US-J02 | As a devotee, I want a 108-bead mala counter with audio-tactile feedback | P1 |
| US-J03 | As a devotee, I want to earn XP and badges for completing chanting rounds | P1 |
| US-J04 | As a devotee, I want word-by-word pronunciation guides for mantras | P2 |

#### Acceptance Criteria

- Japa counter triggers 528 Hz Solfeggio bell sound on each bead tap
- Haptic feedback via `navigator.vibrate(40ms)` on mobile
- XP formula: `XP = Count × 10 + StreakMultiplier × 50`
- Badge progression tied to cumulative chant counts

### 5.3 Chakra Sanctuary

| ID | Story | Priority |
|---|---|---|
| US-C01 | As a practitioner, I want to explore and learn about the 7 chakras | P2 |
| US-C02 | As a practitioner, I want chakra-themed meditations and affirmations | P2 |

### 5.4 Panchang Widget

| ID | Story | Priority |
|---|---|---|
| US-P01 | As a devotee, I want to see today's Panchang (tithi, nakshatra, yoga) | P2 |
| US-P02 | As a devotee, I want auspicious timings for ceremonies | P2 |

---

## 6. Module 4: Yatra (Pilgrimages) 🚌

### 6.1 Yatra Packages

| ID | Story | Priority |
|---|---|---|
| US-YP01 | As a devotee, I want to browse curated yatra packages with details | P0 |
| US-YP02 | As a devotee, I want to see itinerary, inclusions, exclusions, and things to carry | P0 |
| US-YP03 | As a devotee, I want to book a yatra with accommodation, food, and transport options | P0 |
| US-YP04 | As a devotee, I want to add family members with ID proof to the booking | P1 |

### 6.2 Custom Yatra Planner

| ID | Story | Priority |
|---|---|---|
| US-YC01 | As a devotee, I want to build a custom yatra itinerary by adding temples | P1 |
| US-YC02 | As a devotee, I want cost estimation based on accommodation, food, and transport choices | P1 |
| US-YC03 | As a devotee, I want KarmicPath™ to recommend temples based on my birth chart | P1 |
| US-YC04 | As a devotee, I want to see carbon footprint estimates for different transport modes | P2 |
| US-YC05 | As a devotee, I want to request a custom yatra quote | P2 |

#### Acceptance Criteria

- KarmicPath™ scores temples using: planetary friendship matrix + dosha remedial bonus − wait time penalty
- Accommodation tiers: Standard (Dharamshalas) / Comfort (3-star) / Luxury (5-star)
- Transport options: Own Car / Shared AC Coach / EV / Private SUV
- Food options: Satvik / Jain / Regular

---

## 7. Module 5: Dharma Mart 🛒

| ID | Story | Priority |
|---|---|---|
| US-DM01 | As a shopper, I want to browse spiritual products by category | P1 |
| US-DM02 | As a shopper, I want AI-powered product recommendations based on my needs | P2 |
| US-DM03 | As a shopper, I want to see product origin and certification (Satvik Trace) | P2 |
| US-DM04 | As an admin, I want to manage products (CRUD) | P1 |

---

## 8. Module 6: Community (Satsang) 👥

### 8.1 Social Feed

| ID | Story | Priority |
|---|---|---|
| US-SF01 | As a devotee, I want to create posts with images and captions | P1 |
| US-SF02 | As a devotee, I want to like and comment on community posts | P1 |
| US-SF03 | As a devotee, I want to see a personalized feed based on my interests | P2 |

### 8.2 Chat Rooms

| ID | Story | Priority |
|---|---|---|
| US-CR01 | As a devotee, I want to join themed chat rooms (e.g., Bhagavad Gita Discussion) | P1 |
| US-CR02 | As a devotee, I want to send and receive messages in real-time | P1 |
| US-CR03 | As a devotee, I want to see online user counts per room | P2 |

### 8.3 Pandit Directory

| ID | Story | Priority |
|---|---|---|
| US-PD01 | As a devotee, I want to search for pandits by specialization and location | P1 |
| US-PD02 | As a devotee, I want to see pandit profiles with experience, rating, and availability | P1 |
| US-PD03 | As a devotee, I want to book a pandit for a ceremony | P1 |
| US-PD04 | As a pandit, I want to register on the platform for admin verification | P2 |

---

## 9. Module 7: Gamification 🎮

| ID | Story | Priority |
|---|---|---|
| US-G01 | As a devotee, I want to see my spiritual level and XP progress bar | P1 |
| US-G02 | As a devotee, I want a daily streak counter that rewards consistency | P1 |
| US-G03 | As a devotee, I want 5 daily Sadhana tasks to complete | P1 |
| US-G04 | As a devotee, I want to earn achievement badges for milestones | P2 |
| US-G05 | As a devotee, I want a personalized Divya Marga growth pathway | P2 |
| US-G06 | As a devotee, I want to earn and spend Dharma Coins | P2 |
| US-G07 | As a devotee, I want an Amrit Collector engagement game | P2 |

#### Acceptance Criteria

- XP leveling follows exponential curve: each level requires progressively more XP
- Daily tasks: meditate, seva, shloka, darshan, chant
- Streak resets at midnight if no qualifying activity is recorded
- Divya Marga has multi-phase progression with guided milestones

---

## 10. Module 8: Platform 🌐

### 10.1 Multi-Language Support

| ID | Story | Priority |
|---|---|---|
| US-L01 | As a user, I want to switch between English, Hindi, and Telugu | P0 |
| US-L02 | As a user, I want all UI labels and content translated in my selected language | P0 |
| US-L03 | As a user, I want graceful fallback to English when translations are unavailable | P0 |

#### Acceptance Criteria

- Language selection persisted in localStorage
- Content translation uses JSON merge strategy: base (EN) + language overlay
- All I18n keys defined in `I18nContent` interface (100+ keys)

### 10.2 Progressive Web App

| ID | Story | Priority |
|---|---|---|
| US-PW01 | As a user, I want to install the app on my phone's home screen | P1 |
| US-PW02 | As a user, I want the app to work offline for basic browsing | P1 |
| US-PW03 | As a user, I want the app to feel native with smooth animations | P0 |

### 10.3 Authentication

| ID | Story | Priority |
|---|---|---|
| US-AU01 | As a user, I want to register with email and password | P0 |
| US-AU02 | As a user, I want to log in with Google OAuth | P0 |
| US-AU03 | As a user, I want my session to persist via JWT with auto-refresh | P0 |
| US-AU04 | As a user, I want my password hashed securely | P0 |

### 10.4 Search

| ID | Story | Priority |
|---|---|---|
| US-SE01 | As a user, I want a global search across temples, books, and events | P0 |
| US-SE02 | As a user, I want search results grouped by category with counts | P0 |
| US-SE03 | As a user, I want a keyboard shortcut (Cmd+K) to open command palette | P2 |

### 10.5 Notifications

| ID | Story | Priority |
|---|---|---|
| US-N01 | As a user, I want in-app notifications for bookings and achievements | P1 |
| US-N02 | As a user, I want to manage notification preferences | P2 |

---

## 11. Admin Dashboard 🔧

| ID | Story | Priority |
|---|---|---|
| US-AD01 | As an admin, I want to view platform analytics (users, bookings, revenue) | P1 |
| US-AD02 | As an admin, I want to manage temples (CRUD, approve/reject submissions) | P0 |
| US-AD03 | As an admin, I want to manage poojas, yatras, events, festivals | P1 |
| US-AD04 | As an admin, I want to manage users (view, edit roles, deactivate) | P1 |
| US-AD05 | As an admin, I want to manage pandits (verify, edit, remove) | P1 |
| US-AD06 | As an admin, I want to manage books and add new scriptures | P1 |
| US-AD07 | As an admin, I want to view the activity log | P1 |
| US-AD08 | As an admin, I want to manage Dharma Mart products | P1 |
| US-AD09 | As an admin, I want to manage Sankalpa orders and status | P1 |

---

## 12. Non-Functional Requirements (Summary)

| Attribute | Requirement |
|---|---|
| **Performance** | Page load < 2s on 4G; API response < 500ms |
| **Availability** | 99.5% uptime target |
| **Scalability** | Handle 100K concurrent users during festivals |
| **Security** | JWT auth, bcrypt hashing, Helmet headers, rate limiting, input sanitization |
| **Accessibility** | WCAG 2.1 AA compliance target |
| **Internationalization** | 3 languages (EN/HI/TE), extensible to more |
| **Browser Support** | Chrome 90+, Safari 15+, Firefox 90+, Edge 90+ |

> Full non-functional requirements detailed in [04_SRS.md](./04_SRS.md)

---

## 13. Release Plan

| Phase | Features | Target |
|---|---|---|
| **v1.0 (Current)** | All P0 + P1 features across all modules | Launched |
| **v1.1** | Payment gateway integration, push notifications | Q4 2026 |
| **v1.2** | Live darshan streaming, VR darshan partnerships | Q1 2027 |
| **v2.0** | Native mobile apps, 5+ languages, temple IoT integration | Q3 2027 |

---

## 14. Document Cross-References

| Document | Relevance |
|---|---|
| [01_VISION_DOCUMENT.md](./01_VISION_DOCUMENT.md) | Strategic vision |
| [02_BRD.md](./02_BRD.md) | Business requirements |
| [04_SRS.md](./04_SRS.md) | Software requirements specification |
| [09_UI_UX_SPECIFICATION.md](./09_UI_UX_SPECIFICATION.md) | Interface design |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
