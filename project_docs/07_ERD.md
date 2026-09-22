# 🗄️ Dharma Setu — Entity Relationship Diagram (ERD)

**Document Version**: 1.0.0  
**Date**: August 2026  
**Status**: Approved  
**Author**: Dharma Setu Engineering  
**Classification**: Internal — Database Design

---

## 1. Overview

Dharma Setu uses a relational database with **22 tables** organized into 6 domains. JSON columns are used for flexible/nested data within the relational schema.

**Schema file**: [`backend/scripts/schema.sql`](../backend/scripts/schema.sql) (500 lines, 23KB)

---

## 2. Entity Relationship Diagram

```mermaid
erDiagram
    USERS {
        int id PK
        text name
        text email UK
        text password
        text phone
        text role "user|admin|pandit|temple_admin"
        text avatar_url
        text bio
        text auth_provider "local|google"
        json following "user ID array"
        json followers "user ID array"
        json extra
        text created_at
        text updated_at
    }

    TEMPLES {
        int id PK
        text name
        text location
        text history
        text image_url
        real lat
        real lng
        text crowd_level "Low|Medium|High|Very High"
        text darshan_timings
        text deity
        json tags
        int estimated_cost
        int estimated_days
        int featured_order
        text verification_status "verified|pending|community"
        text state
        text district
        json circuit_order
        json extra
    }

    TEMPLE_HISTORY {
        int id PK
        int temple_id FK
        text era
        text period
        text title
        text content
        text image_url
        text source
    }

    POOJAS {
        int id PK
        text name
        text description
        int cost
        text duration
        text image_url
        text service_type "General|Temple|Home|Online"
        json temple_ids "temple ID array"
        text deity
        text benefits
        text samagri
        text procedure
        int is_online
    }

    BOOKS {
        int id PK
        text name
        text description
        text image_url
        text content_key
        text author
        text language
        text tradition
        text category "scripture|commentary|devotional|philosophy"
        json chapters
        json tags
    }

    BOOK_CHAPTERS {
        int id PK
        int book_id FK
        int chapter_no
        text title
        text content
        text summary
        int verse_count
    }

    YATRAS {
        int id PK
        text name
        text description
        json itinerary
        text image_url
        json tiers "name,price,includes"
        int duration_days
        text group_size
        text region
        text difficulty
        text best_season
    }

    EVENTS {
        int id PK
        text name
        text description
        text dates
        text start_date
        text end_date
        text location
        text image_url
        text crowd_level
        int temple_id
        text category "festival|ceremony|yatra|cultural"
    }

    FESTIVALS {
        int id PK
        text name
        text date
        text description
        text deity
        text significance
        json traditions
    }

    PANDITS {
        int id PK
        text name
        text location
        text specialization
        json specialties
        json services "Online|Offline"
        int experience
        real rating
        int cost
        text image_url
        text status "verified|pending|rejected"
        json availability
        json coordinates
        int is_rural
        int event_id
    }

    REMOTE_SEVAS {
        int id PK
        int temple_id
        text temple_name
        text name
        text description
        text category
        int cost
        int pooja_id
        int is_rural_temple
        json deliverables
        json pandit_ids
    }

    PRODUCTS {
        int id PK
        text name
        text description
        int price
        text image_url
        text category
        int stock
        real rating
        int is_certified
        text vendor
    }

    BOOKINGS {
        int id PK
        int user_id FK
        text user_name
        text user_email
        text type "darshan|pooja|yatra|pandit|donation|mart"
        int item_id
        text item_name
        real cost
        json details
        text status "confirmed|cancelled"
        text booking_date
        text time_slot
        text cancelled_at
        text cancel_reason
    }

    SANKALPAS {
        int id PK
        text sankalpa_uid UK
        int user_id
        int seva_id
        text devotee_name
        text gotra
        text rashi
        text nakshatra
        text address
        text pincode
        text phone
        text seva_date
        int pandit_id
        text status "pending|accepted|inprogress|completed|proofuploaded|prasadshipped|delivered"
        text proof_video_url
        text tracking_id
        text pandit_notes
    }

    POSTS {
        int id PK
        int user_id FK
        text user_name
        text image_url
        text caption
        json likes "user ID array"
        json comments "comment objects"
    }

    CHAT_ROOMS {
        int id PK
        text name
        text description
        text icon
        int members_count
        text category
        json tags
        text type "public|private|restricted"
    }

    SATSANG_MESSAGES {
        int id PK
        int room_id FK
        int user_id FK
        text user_name
        text user_avatar
        text text
        text created_at
    }

    ACTIVITY_LOG {
        int id PK
        text type
        text message
        int user_id
        text user_name
        json meta
        text created_at
    }

    AI_ACTIVITY_LOG {
        int id PK
        text type
        text endpoint
        text model
        json requester
        int success
        int duration_ms
        int input_size
        int output_size
        text error
    }

    SPIRITUAL_GROWTH {
        int id PK
        int user_id UK
        int xp
        int level
        int xp_for_next_level
        int xp_for_current_level
        int streak
        json daily_tasks
        text last_update
    }

    USER_PREFERENCES {
        int id PK
        int user_id UK
        json preferences
    }

    BOOKMARKS {
        int id PK
        int user_id FK
        text text
        text context
        text created_at
    }

    PENDING_TEMPLES {
        int id PK
        text name
        text location
        text deity
        text submitted_by
        int submitted_by_user_id
        text status "pending|approved|rejected"
    }

    PENDING_PANDITS {
        int id PK
        text name
        text specialization
        int submitted_by_user_id
        text status "pending|approved|rejected"
    }

    %% Relationships
    USERS ||--o{ BOOKINGS : "places"
    USERS ||--o{ POSTS : "creates"
    USERS ||--o{ SANKALPAS : "orders"
    USERS ||--o| SPIRITUAL_GROWTH : "has"
    USERS ||--o| USER_PREFERENCES : "has"
    USERS ||--o{ BOOKMARKS : "saves"
    USERS ||--o{ SATSANG_MESSAGES : "sends"

    TEMPLES ||--o{ TEMPLE_HISTORY : "has"
    TEMPLES ||--o{ EVENTS : "hosts"

    BOOKS ||--o{ BOOK_CHAPTERS : "contains"

    CHAT_ROOMS ||--o{ SATSANG_MESSAGES : "contains"

    REMOTE_SEVAS ||--o{ SANKALPAS : "ordered_as"
    PANDITS ||--o{ SANKALPAS : "performs"
```

---

## 3. Table Summary

| # | Table | Rows (approx) | Domain | Key Indexes |
|---|---|---|---|---|
| 1 | `users` | Growing | Auth | email (unique), role |
| 2 | `temples` | ~500+ | Content | deity, state, verification_status |
| 3 | `temple_history` | ~1000+ | Content | temple_id |
| 4 | `poojas` | ~50+ | Content | deity, service_type |
| 5 | `books` | ~30+ | Content | category, tradition |
| 6 | `book_chapters` | ~500+ | Content | book_id |
| 7 | `yatras` | ~20+ | Content | — |
| 8 | `events` | ~30+ | Content | start_date |
| 9 | `festivals` | ~50+ | Content | — |
| 10 | `pandits` | ~100+ | Content | status, location |
| 11 | `remote_sevas` | ~20+ | Content | — |
| 12 | `products` | ~100+ | Commerce | category |
| 13 | `bookings` | Growing | Transaction | user_id, status |
| 14 | `sankalpas` | Growing | Transaction | sankalpa_uid (unique) |
| 15 | `posts` | Growing | Social | user_id |
| 16 | `chat_rooms` | ~10+ | Social | — |
| 17 | `satsang_messages` | Growing | Social | room_id |
| 18 | `activity_log` | Growing | Audit | type |
| 19 | `ai_activity_log` | Growing | Audit | — |
| 20 | `spiritual_growth` | Growing | Gamification | user_id (unique) |
| 21 | `user_preferences` | Growing | User Data | user_id (unique) |
| 22 | `bookmarks` | Growing | User Data | user_id |
| 23 | `pending_temples` | Transient | Moderation | — |
| 24 | `pending_pandits` | Transient | Moderation | — |

---

## 4. JSON Column Schemas

Several tables use JSON text columns for flexible nested data:

### 4.1 `users.following` / `users.followers`
```json
[1, 5, 12, 34]  // Array of user IDs
```

### 4.2 `temples.circuit_order`
```json
{ "char_dham": 1, "jyotirlinga": 3, "shakti_peetha": 7 }
```

### 4.3 `temples.tags`
```json
["Jyotirlinga", "Shiva", "Ancient", "UNESCO"]
```

### 4.4 `poojas.temple_ids`
```json
[1, 5, 12]  // Temples where this pooja is available
```

### 4.5 `yatras.tiers`
```json
[
    { "name": "Standard", "cost": 15000, "description": "Dharamshala stays" },
    { "name": "Comfort", "cost": 35000, "description": "3-star hotels" },
    { "name": "Luxury", "cost": 75000, "description": "5-star premium" }
]
```

### 4.6 `pandits.availability`
```json
{
    "days": [1, 2, 3, 4, 5],
    "hours": [{ "start": "06:00", "end": "12:00" }, { "start": "16:00", "end": "20:00" }],
    "offDates": ["2026-10-12", "2026-11-01"]
}
```

### 4.7 `bookings.details`
```json
{
    "tierName": "VIP",
    "numberOfPersons": 4,
    "familyMembers": [{ "name": "...", "idProof": "..." }],
    "panditName": "Pandit Sharma",
    "address": "..."
}
```

### 4.8 `spiritual_growth.daily_tasks`
```json
[
    { "type": "meditate", "isCompleted": false },
    { "type": "seva", "isCompleted": true },
    { "type": "shloka", "isCompleted": false },
    { "type": "darshan", "isCompleted": false },
    { "type": "chant", "isCompleted": true }
]
```

---

## 5. Index Strategy

| Index | Table | Column(s) | Purpose |
|---|---|---|---|
| `idx_users_email` | users | email | Login lookups |
| `idx_users_role` | users | role | Role-based queries |
| `idx_temples_deity` | temples | deity | Filter by deity |
| `idx_temples_state` | temples | state | State sanctuary view |
| `idx_temples_verified` | temples | verification_status | Trust layer filtering |
| `idx_temple_history_temple` | temple_history | temple_id | History for a temple |
| `idx_poojas_deity` | poojas | deity | Filter poojas by deity |
| `idx_poojas_service_type` | poojas | service_type | Filter by service type |
| `idx_books_category` | books | category | Browse by category |
| `idx_books_tradition` | books | tradition | Browse by tradition |
| `idx_chapters_book` | book_chapters | book_id | Get chapters for book |
| `idx_events_start` | events | start_date | Upcoming events |
| `idx_pandits_status` | pandits | status | Verified pandits only |
| `idx_pandits_location` | pandits | location | Location-based search |
| `idx_products_category` | products | category | Browse by category |
| `idx_bookings_user` | bookings | user_id | User booking history |
| `idx_bookings_status` | bookings | status | Active/cancelled filter |
| `idx_posts_user` | posts | user_id | User's posts |
| `idx_satsang_room` | satsang_messages | room_id | Messages per room |
| `idx_activity_type` | activity_log | type | Filter activity logs |
| `idx_bookmarks_user` | bookmarks | user_id | User's bookmarks |

---

## 6. Migration Strategy

### 6.1 Migration Files

| File | Purpose |
|---|---|
| `backend/scripts/schema.sql` | Full schema (500 lines) — applied by `npm run db:migrate` |
| `backend/migrations/001_initial_schema.sql` | Initial baseline schema |
| `backend/migrations/002_add_vector_rag.sql` | Vector embeddings for RAG |

### 6.2 Migration Commands

```bash
npm run db:migrate         # Apply schema (idempotent — CREATE IF NOT EXISTS)
npm run db:seed            # Import JSON data into PostgreSQL
npm run db:reset           # Drop public schema and re-apply from scratch
```

---

## 7. Document Cross-References

| Document | Relevance |
|---|---|
| [06_LLD.md](./06_LLD.md) | Repository and driver implementation details |
| [08_API_SPECIFICATION.md](./08_API_SPECIFICATION.md) | API data contracts |
| [04_SRS.md](./04_SRS.md) | Data requirements |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
