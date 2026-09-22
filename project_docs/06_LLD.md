# 🔬 Dharma Setu — Low-Level Design (LLD)

**Document Version**: 1.0.0  
**Date**: August 2026  
**Status**: Approved  
**Author**: Dharma Setu Engineering  
**Classification**: Internal — Engineering

---

## 1. Introduction

This Low-Level Design document provides detailed module-level design for every layer of the Dharma Setu platform — classes, methods, algorithms, React component hierarchy, context structures, and proprietary engine internals.

---

## 2. Backend Module Design

### 2.1 Service Layer Pattern

Every domain service follows a consistent pattern:

```javascript
// Pattern: Stateless singleton service module
import { repository } from '../repositories/domainRepo.js';
import { ValidationError, NotFoundError } from '../middleware/responseHandler.js';

export const domainService = {
    async getAll() { ... },
    async getById(id) { ... },
    async create(data) { ... },
    async update(id, data) { ... },
    async delete(id) { ... },
};
```

### 2.2 Authentication Service (`authService.js`)

```
authService
├── registerUser({ name, email, password, phone? })
│   ├── Check email uniqueness (usersRepo.findByEmail)
│   ├── Hash password (bcrypt)
│   ├── Create user record (usersRepo.create)
│   ├── Initialize spiritual_growth record
│   ├── Sign JWT access token (JWT_SECRET)
│   ├── Sign JWT refresh token (JWT_REFRESH_SECRET)
│   ├── Log activity
│   └── Return { user, token, refreshToken }
│
├── loginUser({ email, password })
│   ├── Find user by email
│   ├── Compare password hash (bcrypt.compare)
│   ├── Sign tokens
│   ├── Log activity
│   └── Return { user, token, refreshToken }
│
├── loginGoogle({ credential })
│   ├── Verify Google ID token (google-auth-library)
│   ├── Extract { email, name, picture }
│   ├── Find or create user (auth_provider: 'google')
│   ├── Sign tokens
│   └── Return { user, token, refreshToken }
│
├── verifyToken(token)
│   ├── jwt.verify(token, JWT_SECRET)
│   ├── Find user by decoded ID
│   └── Return user object
│
└── refreshToken(refreshToken)
    ├── jwt.verify(refreshToken, JWT_REFRESH_SECRET)
    ├── Find user by decoded ID
    ├── Sign new access + refresh tokens
    └── Return { token, refreshToken }
```

### 2.3 Booking Service (`bookingService.js`)

```
bookingService
├── createBooking(userId, bookingData)
│   ├── Validate booking type ∈ {darshan, pooja, yatra, custom_yatra, pandit, donation, mart}
│   ├── Validate referenced item exists
│   ├── Calculate cost based on tier/options
│   ├── Create booking record
│   ├── Update user gamification (XP, streak)
│   ├── Log activity
│   └── Return booking with confirmation ID
│
├── getUserBookings(userId)
│   ├── Query bookings by user_id
│   ├── Sort by timestamp descending
│   └── Return enriched booking list
│
├── cancelBooking(userId, bookingId, reason?)
│   ├── Verify booking belongs to user
│   ├── Check cancellation eligibility
│   ├── Update status to 'cancelled'
│   ├── Record cancellation timestamp + reason
│   └── Return updated booking
│
└── getAllBookings()  // Admin
    ├── Query all bookings
    ├── Join with user info
    └── Return paginated list
```

### 2.4 Chat Service (`chatService.js`)

```
chatService
├── getRooms()
│   └── Return all chat_rooms with member counts
│
├── getRoomMessages(roomId, limit?, offset?)
│   ├── Validate room exists
│   ├── Query satsang_messages by room_id
│   ├── Sort by created_at ascending
│   └── Return messages with user avatars
│
├── sendMessage(roomId, userId, text)
│   ├── Validate room exists
│   ├── Sanitize message text
│   ├── Create satsang_messages record
│   ├── Update room's last_active timestamp
│   ├── Increment message_count
│   └── Return created message
│
└── getOnlineUsers()
    └── Return users active in last 5 minutes
```

### 2.5 Growth Service (`growthService.js`)

```
growthService
├── getGrowthData(userId)
│   ├── Find or create spiritual_growth record
│   ├── Check streak continuity (midnight reset)
│   ├── Reset daily tasks if new day
│   └── Return { xp, level, streak, dailyTasks, xpForNextLevel }
│
├── completeTask(userId, taskType)
│   ├── Validate taskType ∈ {meditate, seva, shloka, darshan, chant}
│   ├── Mark task as completed
│   ├── Award XP: base + streak multiplier
│   ├── Check level-up threshold
│   │   └── If xp ≥ xpForNextLevel → level++, recalculate thresholds
│   ├── Update streak counter
│   └── Return updated growth data
│
└── getLifetimeStats(userId)
    ├── Count distinct temples from bookings
    ├── Count pooja bookings
    ├── Count seva/donation bookings
    ├── Count book read sessions
    └── Return { templesVisited, poojasBooked, sevaOffered, knowledgeRead }

XP Leveling Formula:
    xpForNextLevel = 100 × (1.5 ^ (level - 1))
    
    Level 1: 100 XP
    Level 2: 150 XP
    Level 3: 225 XP
    Level 4: 337 XP
    Level 5: 506 XP
    ...
```

### 2.6 Sankalpa Service (`sankalpaService.js`)

```
sankalpaService
├── createSankalpa(userId, data)
│   ├── Generate unique sankalpa_uid
│   ├── Validate seva_id exists
│   ├── Validate pandit_id exists and is verified
│   ├── Create sankalpas record (status: 'pending')
│   └── Return sankalpa with UID
│
├── getUserSankalpas(userId)
│   └── Query sankalpas by user_id
│
├── updateStatus(sankalpaId, newStatus, actor)
│   ├── Validate status transition is legal
│   │   Status Machine:
│   │   Pending → Accepted (by Pandit)
│   │   Accepted → InProgress (by Pandit)
│   │   InProgress → Completed (by Pandit)
│   │   Completed → ProofUploaded (by Pandit)
│   │   ProofUploaded → PrasadShipped (by Admin)
│   │   PrasadShipped → Delivered (by System/Admin)
│   ├── Update status field
│   └── Return updated sankalpa
│
└── uploadProof(sankalpaId, proofVideoUrl, panditNotes)
    ├── Validate sankalpa status is 'Completed'
    ├── Set proof_video_url and pandit_notes
    ├── Update status to 'ProofUploaded'
    └── Return updated sankalpa
```

---

## 3. Repository Layer Design

### 3.1 Repository Pattern

Each repository wraps the database driver with domain-specific query logic:

```javascript
// repositories/usersRepo.js (key methods)
import db from '../db.js';

export const usersRepo = {
    findAll:        ()          => db.read('users'),
    findById:       (id)        => db.find('users', u => u.id === id),
    findByEmail:    (email)     => db.find('users', u => u.email === email),
    create:         (userData)  => db.insert('users', userData),
    update:         (id, data)  => db.update('users', id, data),
    delete:         (id)        => db.delete('users', id),
    
    // Domain-specific queries
    findByRole:     (role)      => db.find('users', u => u.role === role),
    search:         (query)     => db.find('users', u => 
                                    u.name.toLowerCase().includes(query) || 
                                    u.email.toLowerCase().includes(query)),
};
```

### 3.2 Repository File Map

| Repository | Entity | Key Methods |
|---|---|---|
| `usersRepo.js` (4.6KB) | users | findByEmail, findByRole, updateFollowers |
| `bookingsRepo.js` (1.9KB) | bookings | findByUserId, findByType, cancel |
| `chatsRepo.js` (3KB) | chat_rooms, satsang_messages | getRoomMessages, sendMessage |
| `postsRepo.js` (1.6KB) | posts | createPost, toggleLike, addComment |
| `sankalpasRepo.js` (2.1KB) | sankalpas | findByUserId, updateStatus, uploadProof |
| `templesRepo.js` (389B) | temples | findByDeity, findByState |
| `poojasRepo.js` (385B) | poojas | findByTemple, findByDeity |
| `booksRepo.js` (381B) | books | findByCategory |
| `yatrasRepo.js` (385B) | yatras | findByRegion |
| `growthRepo.js` (1.5KB) | spiritual_growth | findByUserId, updateXP |
| `prefsRepo.js` (1KB) | user_preferences | getPrefs, updatePrefs |
| `activityRepo.js` (807B) | activity_log | log, getRecent |
| `index.js` (558B) | N/A | Barrel export of all repos |

---

## 4. Middleware Chain Design

### 4.1 Request Processing Pipeline

```
Incoming HTTP Request
    │
    ├─► Helmet (Security Headers)
    ├─► HTTPS Redirect (Production)
    ├─► Compression (gzip/brotli)
    ├─► CORS Check (Origin whitelist)
    ├─► Body Parser (JSON, 1MB limit)
    ├─► Rate Limiter (200 req/15min)
    ├─► Development Logger
    │
    ├─► Route Matching
    │   ├─► authenticate() — JWT verification, attach req.user
    │   ├─► authorize(role) — Role check (admin, pandit, etc.)
    │   ├─► validateRequest(schema) — Joi schema validation
    │   └─► Route Handler → Service → Repository → DB
    │
    ├─► standardResponse(res, 200, data, message)
    │   OR
    ├─► Error thrown
    │   └─► Global Error Handler
    │       ├── Joi ValidationError → 400
    │       ├── JWT Error → 401
    │       ├── AppError subclass → mapped status
    │       └── Unknown → 500 (sanitized in production)
    │
    └─► Response sent to client
```

### 4.2 Sanitization Middleware (`sanitize.js`)

```
sanitize(req, res, next)
├── Deep-traverse req.body
├── For each string value:
│   ├── DOMPurify.sanitize(value) — Remove XSS vectors
│   ├── Trim whitespace
│   └── Replace if changed
├── Deep-traverse req.params (same)
├── Deep-traverse req.query (same)
└── next()
```

---

## 5. Frontend Component Architecture

### 5.1 Context Provider Stack

```
<React.StrictMode>
  <ThemeProvider>              // Dark/light mode, CSS variable management
    <AuthProvider>             // User session, login/register/logout
      <NotificationProvider>   // In-app notification bell
        <ToastProvider>        // Toast messages for action feedback
          <ModalProvider>      // Global modal management (37 types)
            <SpiritualJourneyProvider>  // XP, streak, daily tasks
              <YatraPlannerProvider>    // Custom yatra itinerary builder
                <App />
              </YatraPlannerProvider>
            </SpiritualJourneyProvider>
          </ModalProvider>
        </ToastProvider>
      </NotificationProvider>
    </AuthProvider>
  </ThemeProvider>
</React.StrictMode>
```

### 5.2 Context Internals

#### AuthContext

```typescript
interface AuthContextValue {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    loginWithGoogle: (credential: string) => Promise<void>;
    logout: () => void;
    updateUser: (updates: Partial<User>) => void;
}
// Storage: localStorage for token persistence
// Auto-verify: On mount, verify stored token via GET /api/auth/verify
```

#### SpiritualJourneyContext

```typescript
interface SpiritualJourneyContextValue {
    growth: SpiritualGrowthData | null;
    lifetimeStats: LifetimeStats;
    achievements: Achievement[];
    unlockedAchievements: Achievement[];
    completeTask: (taskType: TaskType) => Promise<void>;
    refreshGrowth: () => Promise<void>;
}
// XP calculations run server-side via POST /api/growth/task
// Achievement checking runs client-side against lifetimeStats
```

#### YatraPlannerContext

```typescript
interface YatraPlannerContextValue {
    plan: YatraPlanItem[];
    settings: YatraPlanSettings;
    addTemple: (temple: Temple) => void;
    removeTemple: (templeId: number) => void;
    reorderPlan: (fromIndex: number, toIndex: number) => void;
    updateSettings: (settings: Partial<YatraPlanSettings>) => void;
    calculateCost: () => number;
    calculateCarbonFootprint: () => number;
    clearPlan: () => void;
}
// Cost estimation: accommodation_per_day × days + food_per_day × days + transport_cost
// Carbon: transport_mode emission_factor × total_distance_km
```

### 5.3 Component Size Analysis (Top 20)

| Component | Size | Responsibility |
|---|---|---|
| `SlokaWidget.tsx` | 73KB | Rich sloka display with animations, audio, sharing |
| `MeditationZone.tsx` | 55KB | Guided meditation with soundscapes, timers, ambience |
| `DivyaMarga.tsx` | 52KB | Multi-phase spiritual growth pathway |
| `apiService.ts` | 51KB | All API data fetching and mutations |
| `config.ts` | 45KB | App configuration, i18n content, data constants |
| `GridView.tsx` | 45KB | Universal grid view for temples, poojas, yatras, events |
| `KnowledgeView.tsx` | 44KB | Knowledge hub with articles, vedas, history |
| `aiService.ts` | 44KB | AI Guru, scripture explanation, shopping assistant |
| `ChakraSanctuary.tsx` | 40KB | 7-chakra interactive explorer |
| `AdminDashboard.tsx` | 39KB | Full admin panel with all management tabs |
| `DharmaMart.tsx` | 31KB | E-commerce shop with categories, cart, AI shopper |
| `StateSanctuary.tsx` | 29KB | State-wise temple explorer |
| `PoojaBookingModal.tsx` | 29KB | Complex booking form with pandit, date, temple selection |
| `PillarGrid.tsx` | 25KB | Feature pillar navigation grid |
| `TempleDetail.tsx` | 24KB | Temple detail page with history, bookings, crowd |
| `EcoInnovationModal.tsx` | 24KB | Eco-innovation hub (floral waste, Pooja Gadi) |
| `SatsangView.tsx` | 23KB | Community feed with posts and chat |
| `AIShopper.tsx` | 22KB | AI-powered product recommendations |
| `Home.tsx` | 22KB | Landing page with featured content |
| `Sidebar.tsx` | 20KB | Navigation sidebar with collapsible menu |

---

## 6. Proprietary Algorithm Internals

### 6.1 Proof-of-Sankalpa™ Engine

**File**: `frontend/src/services/proofOfSankalpaEngine.ts`

```
Algorithm: computeTrustScore(execution, garbhagrihaCoords, timeWindow)

Input:
    execution.coordinates: { lat, lng }  — Where the pooja was performed
    execution.timestamp: Date            — When executed
    garbhagrihaCoords: { lat, lng }      — Temple sanctum GPS
    timeWindow: { start, end }           — Muhurat window

Process:
    1. SPATIAL PENALTY
       d = haversineDistance(execution.coordinates, garbhagrihaCoords)
       P_spatial = min(40, d × 0.2)
       // 0m → 0 penalty, 100m → 20 penalty, 200m+ → 40 penalty (max)

    2. TEMPORAL PENALTY
       if execution.timestamp ∉ [timeWindow.start, timeWindow.end]:
           P_temporal = 25
       else:
           P_temporal = 0

    3. ACOUSTIC PENALTY (placeholder for future audio analysis)
       P_acoustic = 0  // Will analyze bell frequency matching

    4. TRUST SCORE
       T = clamp(0, 100, 100 - P_spatial - P_temporal - P_acoustic)

    5. CERTIFICATE HASH
       hash = SHA256(bookingId || devoteeName || gotra || 
                     garbhagrihaCoords || timestamp)

Output:
    { trustScore: T, certificate: hash, penalties: { spatial, temporal, acoustic } }

Haversine Formula:
    d = 2R × arcsin(√(sin²(Δφ/2) + cos(φ₁)cos(φ₂)sin²(Δλ/2)))
    where R = 6371000 meters
```

### 6.2 KarmicPath™ Navagraha Engine

**File**: `frontend/src/services/karmicPathEngine.ts`

```
Algorithm: scoreTemple(temple, userProfile)

Input:
    temple: { deity, tags, crowdLevel }
    userProfile: { nakshatra, rashi, activeDoshas }

Process:
    1. PLANETARY FRIENDSHIP SCORE
       userPlanet = getPlanetForNakshatra(userProfile.nakshatra)
       templePlanet = getPlanetForDeity(temple.deity)
       H = friendshipMatrix[userPlanet][templePlanet]  // Range: [65, 98]

    2. DOSHA REMEDIAL BONUS
       if temple offers remedial rites for userProfile.activeDoshas:
           δ_dosha = 1
       else:
           δ_dosha = 0
       doshaBonus = δ_dosha × 15

    3. WAIT TIME PENALTY
       waitMinutes = estimateWaitTime(temple.crowdLevel)
       // Low=10, Medium=30, High=60, Very High=120
       waitPenalty = 0.25 × waitMinutes

    4. KARMIC UTILITY SCORE
       U = H + doshaBonus - waitPenalty

Output:
    { templeId, karmicScore: U, reasoning: string }

Friendship Matrix (excerpt):
    Sun-Sun: 95, Sun-Moon: 90, Sun-Mars: 85
    Moon-Moon: 92, Moon-Venus: 88
    Rahu-Saturn: 70, Ketu-Mars: 75
    ...
```

### 6.3 Dharma-AI Offline Search Engine

**File**: `frontend/src/services/dharmaEngine.ts`

```
Algorithm: searchScriptures(query, corpus)

Process:
    1. QUERY EXPANSION
       expandedTerms = [query]
       for synonym in SYNONYM_MATRIX:  // 80+ entries
           if synonym.english matches query:
               expandedTerms.push(...synonym.vedicTerms)
       // Example: "liberation" → ["liberation", "moksha", "kaivalya", "mukti", "nirvana"]

    2. TF-IDF SCORING (per document in corpus)
       for each document:
           score = 0
           for each term in expandedTerms:
               tf = termFrequency(term, document)
               idf = log(totalDocs / docsContaining(term))
               score += tf × idf

    3. FUZZY MATCHING (Levenshtein Distance)
       for each term in expandedTerms:
           for each word in document:
               distance = levenshteinDistance(term, word)
               if distance ≤ 2:  // tolerance threshold
                   score += (1 - distance/term.length) × idf

    4. RANKING
       Sort results by score descending
       Return top 20 results

Synonym Matrix Excerpt:
    { english: "liberation", vedic: ["moksha", "kaivalya", "mukti", "nirvana", "apavarga"] }
    { english: "meditation", vedic: ["dhyana", "dharana", "samadhi", "yoga nidra"] }
    { english: "god",        vedic: ["brahman", "ishvara", "bhagavan", "paramatma"] }
    { english: "soul",       vedic: ["atman", "jivatma", "purusha", "chaitanya"] }
    ...80+ entries
```

### 6.4 Japa Sadhana Engine

**File**: `frontend/src/components/ChantingZone.tsx`

```
Algorithm: processBeadTap(currentCount, sessionStreak)

Process:
    1. INCREMENT COUNT
       count = currentCount + 1

    2. AUDIO FEEDBACK
       Play Web Audio oscillator at 528 Hz (Solfeggio frequency)
       Duration: 150ms, Type: sine wave

    3. HAPTIC FEEDBACK
       navigator.vibrate(40)  // 40ms pulse

    4. CHECK MALA COMPLETION (108 beads)
       if count % 108 === 0:
           malaCount = count / 108
           playCompletionSound()  // Extended bell

    5. XP CALCULATION
       xpGained = count × 10 + sessionStreak × 50

    6. BADGE CHECK
       for each badge in BADGE_DEFINITIONS:
           if totalJapaCount >= badge.chantCount:
               unlock(badge)

Badge Progression:
    "Chant Beginner"    — 108 chants
    "Mantra Seeker"     — 1,080 chants
    "Japa Devotee"      — 10,800 chants
    "Mantra Master"     — 108,000 chants
```

---

## 7. Database Driver Internals

### 7.1 Schema Map (`db/schema-map.js`)

The schema map translates between JSON file names and SQL table structures:

```javascript
// Maps collection names to table definitions
const schemaMap = {
    users: {
        table: 'users',
        jsonFile: 'users.json',
        primaryKey: 'id',
        columns: ['id', 'name', 'email', 'password', 'role', ...],
        jsonColumns: ['following', 'followers', 'extra'],
        // jsonColumns are JSON.parse()'d on read and JSON.stringify()'d on write
    },
    temples: { ... },
    poojas: { ... },
    // ... 20+ collections
};
```

### 7.2 JSON Driver (`db/jsonDriver.js`)

```
Operations:
    read(collection)
        → Read file: backend/database/{collection}.json
        → Parse JSON
        → Return array

    find(collection, predicate)
        → read(collection)
        → Array.filter(predicate)
        → Return first match or filtered array

    insert(collection, record)
        → read(collection)
        → Assign next ID: Math.max(...ids) + 1
        → Push record
        → Write file back
        → Return inserted record

    update(collection, id, data)
        → read(collection)
        → Find record by id
        → Object.assign(record, data)
        → Write file back
        → Return updated record

    delete(collection, id)
        → read(collection)
        → Filter out record with id
        → Write file back
        → Return deleted record
```

### 7.3 PostgreSQL Driver (`db/pgDriver.js`)

```
Operations:
    read(collection)
        → SELECT * FROM {table}
        → Parse JSON columns
        → Return rows

    find(collection, predicate)
        → read(collection)
        → Apply predicate in-memory (for complex filters)
        → OR build WHERE clause (for simple key-value filters)

    insert(collection, record)
        → Serialize JSON columns
        → INSERT INTO {table} (...) VALUES (...) RETURNING *
        → Parse JSON columns on result
        → Return inserted row

    update(collection, id, data)
        → Serialize JSON columns
        → UPDATE {table} SET ... WHERE id = $1 RETURNING *
        → Parse JSON columns on result
        → Return updated row

    delete(collection, id)
        → DELETE FROM {table} WHERE id = $1 RETURNING *
        → Return deleted row

Connection Pool:
    pool = new Pool({
        connectionString: DATABASE_URL,
        max: PG_POOL_MAX || 20,
        connectionTimeoutMillis: PG_CONNECT_TIMEOUT_MS || 5000,
        idleTimeoutMillis: PG_IDLE_TIMEOUT_MS || 30000,
        ssl: PG_SSL ? { rejectUnauthorized: false } : undefined,
    })
```

---

## 8. Frontend Routing Architecture

### 8.1 Route Configuration (`AppRouter.tsx`)

```typescript
const routes = [
    { path: '/',              element: <Home />,              lazy: false },
    { path: '/temples',       element: <GridView type="temples" />, lazy: true },
    { path: '/temple/:id',    element: <TempleDetail />,      lazy: true },
    { path: '/poojas',        element: <GridView type="poojas" />, lazy: true },
    { path: '/yatras',        element: <GridView type="yatras" />, lazy: true },
    { path: '/events',        element: <GridView type="events" />, lazy: true },
    { path: '/event/:id',     element: <EventDetail />,       lazy: true },
    { path: '/knowledge',     element: <KnowledgeView />,     lazy: true },
    { path: '/book/:key',     element: <BookReader />,        lazy: true },
    { path: '/search',        element: <SearchView />,        lazy: true },
    { path: '/settings',      element: <SettingsView />,      lazy: true },
    { path: '/meditation',    element: <MeditationZone />,    lazy: true },
    { path: '/chanting',      element: <ChantingZone />,      lazy: true },
    { path: '/chakra',        element: <ChakraSanctuary />,   lazy: true },
    { path: '/yatra-planner', element: <YatraPlannerView />,  lazy: true },
    { path: '/satsang',       element: <SatsangView />,       lazy: true },
    { path: '/divya-marga',   element: <DivyaMarga />,        lazy: true },
    { path: '/mart',          element: <DharmaMart />,        lazy: true },
    { path: '/cosmos',        element: <CosmosView />,        lazy: true },
    { path: '/admin',         element: <AdminDashboard />,    lazy: true, auth: 'admin' },
    // ... 27 total view routes
];
```

### 8.2 Lazy Loading Strategy

```typescript
// All non-home routes are lazy-loaded
const MeditationZone = React.lazy(() => import('./MeditationZone'));

// Wrapped with Suspense + SubscreenLoader
<Suspense fallback={<SubscreenLoader />}>
    <MeditationZone />
</Suspense>
```

---

## 9. Document Cross-References

| Document | Relevance |
|---|---|
| [05_HLD.md](./05_HLD.md) | High-level architecture |
| [07_ERD.md](./07_ERD.md) | Database entity relationships |
| [08_API_SPECIFICATION.md](./08_API_SPECIFICATION.md) | API endpoints |
| [Patent Specification](../DHARMA_SETU_ALGORITHMIC_PATENT_SPECIFICATION.md) | Algorithm formulas |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
