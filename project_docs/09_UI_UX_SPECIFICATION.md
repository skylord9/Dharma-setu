# 🎨 Dharma Setu — UI/UX Specification

**Document Version**: 1.0.0  
**Date**: August 2026  
**Status**: Approved  
**Author**: Dharma Setu Engineering

---

## 1. Design Philosophy

Dharma Setu's UI is designed to feel **sacred yet modern** — blending ancient Dharmic aesthetics (warm saffron tones, temple motifs, sacred geometry) with premium modern design patterns (glassmorphism, micro-animations, smooth transitions).

### 1.1 Design Principles

| Principle | Implementation |
|---|---|
| **Sacred Aesthetics** | Warm color palette, temple-inspired iconography, reverent typography |
| **Premium Feel** | Smooth animations, glassmorphism, gradient backgrounds |
| **Accessibility** | Responsive layout, readable contrast, keyboard navigation |
| **Cultural Authenticity** | Sanskrit terminology, Devanagari script, traditional motifs |
| **Progressive Disclosure** | Simple surface, deep detail on interaction |

---

## 2. Design System

### 2.1 Color Palette

```css
/* Primary — Saffron/Sacred */
--primary:          #F97316;    /* Saffron orange */
--primary-light:    #FB923C;
--primary-dark:     #EA580C;

/* Secondary — Temple Gold */
--secondary:        #D4A017;    /* Gold */
--secondary-light:  #F5D060;

/* Background — Dark Mode (Default) */
--bg-primary:       #0F172A;    /* Deep navy */
--bg-secondary:     #1E293B;    /* Slate */
--bg-card:          #1E293B80;  /* Semi-transparent */

/* Text */
--text-primary:     #F8FAFC;    /* White */
--text-secondary:   #94A3B8;    /* Muted slate */
--text-accent:      #FB923C;    /* Saffron accent */

/* Semantic */
--success:          #22C55E;
--warning:          #EAB308;
--error:            #EF4444;
--info:             #3B82F6;

/* Glassmorphism */
--glass-bg:         rgba(30, 41, 59, 0.6);
--glass-border:     rgba(248, 250, 252, 0.1);
--glass-blur:       12px;
```

### 2.2 Typography

| Element | Font | Size | Weight |
|---|---|---|---|
| App Title | System (Inter/San Francisco) | 24px | 800 |
| Page Heading (h1) | System | 28px | 700 |
| Section Heading (h2) | System | 20px | 600 |
| Card Title | System | 16px | 600 |
| Body Text | System | 14px | 400 |
| Caption/Label | System | 12px | 500 |
| Sanskrit Text | Noto Sans Devanagari | 16px | 400 |

### 2.3 Spacing System

```
4px   — xs   (tight spacing, icon gaps)
8px   — sm   (card padding, between labels)
12px  — md   (section gaps)
16px  — lg   (card margins)
24px  — xl   (section separators)
32px  — 2xl  (page padding)
48px  — 3xl  (major sections)
```

### 2.4 Border Radius

```
4px   — sm   (badges, tags)
8px   — md   (cards, inputs)
12px  — lg   (modals, large cards)
16px  — xl   (floating dock, hero cards)
9999px — full (avatars, circular buttons)
```

---

## 3. Navigation Architecture

### 3.1 Navigation Structure

```
┌─────────────────────────────────────────────────────────┐
│  Header (Logo, Search, Notifications, Profile)           │
├────────────┬────────────────────────────────────────────┤
│            │                                             │
│  Sidebar   │              Main Content Area              │
│  (Desktop) │              (View Router)                  │
│            │                                             │
│  • Home    │                                             │
│  • Temples │                                             │
│  • Poojas  │                                             │
│  • Yatras  │                                             │
│  • Knowledge│                                            │
│  • Events  │                                             │
│  • Satsang │                                             │
│  • Mart    │                                             │
│  • Meditation                                            │
│  • Cosmos  │                                             │
│  • Settings│                                             │
│  • Admin   │  (admin only)                               │
│            │                                             │
├────────────┴────────────────────────────────────────────┤
│  Floating Dock (Mobile) — 5 primary icons               │
│  [Home] [Temples] [Poojas] [Search] [Profile]           │
└─────────────────────────────────────────────────────────┘
```

### 3.2 View Map (27 Views)

| View | Path | Component | Description |
|---|---|---|---|
| Home | `/` | `Home.tsx` | Landing page, featured content, hero |
| Temples | `/temples` | `GridView.tsx` | Temple directory grid |
| Temple Detail | `/temple/:id` | `TempleDetail.tsx` | Single temple page |
| Poojas | `/poojas` | `GridView.tsx` | Pooja catalog grid |
| Yatras | `/yatras` | `GridView.tsx` | Yatra packages grid |
| Events | `/events` | `GridView.tsx` | Events listing |
| Event Detail | `/event/:id` | `EventDetail.tsx` | Single event page |
| Knowledge | `/knowledge` | `KnowledgeView.tsx` | Vedic library hub |
| Book Reader | `/book/:key` | `BookReader.tsx` | Scripture reader |
| Search | `/search` | `SearchView.tsx` | Global search results |
| Settings | `/settings` | `SettingsView.tsx` | User preferences |
| Meditation | `/meditation` | `MeditationZone.tsx` | Guided meditation |
| Chanting | `/chanting` | `ChantingZone.tsx` | Japa mala counter |
| Chakra | `/chakra` | `ChakraSanctuary.tsx` | Chakra explorer |
| Yatra Planner | `/yatra-planner` | `YatraPlannerView.tsx` | Custom itinerary builder |
| Satsang | `/satsang` | `SatsangView.tsx` | Community feed + chat |
| Divya Marga | `/divya-marga` | `DivyaMarga.tsx` | Spiritual pathway |
| Mart | `/mart` | `DharmaMart.tsx` | Spiritual shop |
| Cosmos | `/cosmos` | `CosmosView.tsx` | Interactive cosmos view |
| Admin | `/admin` | `AdminDashboard.tsx` | Admin panel |
| Saved Insights | — | `SavedInsights.tsx` | AI bookmarks |
| State Sanctuary | — | `StateSanctuary.tsx` | State-wise temples |
| Restoration | — | `RestorationSanctuary.tsx` | Temple restoration |
| Nearby | — | `NearbyView.tsx` | GPS-based nearby temples |
| Pandits | — | `PanditsView.tsx` | Pandit directory |
| Library | — | `VedasView.tsx` | Vedas and scriptures |
| Explore | — | `ExploreView.tsx` | Discovery feed |

### 3.3 Modal System (37 Modal Types)

| Modal | Trigger | Component |
|---|---|---|
| `login` | Login/Register button | `LoginModal.tsx` |
| `darshanBooking` | Book Darshan button | `DarshanBookingModal.tsx` |
| `poojaBooking` | Book Pooja button | `PoojaBookingModal.tsx` |
| `yatraBooking` | Book Yatra button | `YatraBookingModal.tsx` |
| `panditBooking` | Book Pandit button | `PanditBookingModal.tsx` |
| `bookingConfirmation` | After booking | `BookingConfirmationModal.tsx` |
| `donation` | Donate button | `DonationModal.tsx` |
| `aiGuruChat` | AI Guru button | `AIGuruModal.tsx` |
| `liveDarshan` | Live Darshan link | `LiveDarshanModal.tsx` |
| `vrDarshan` | VR Darshan button | `VRDarshanModal.tsx` |
| `crowdAlert` | High crowd detected | `CrowdAlertModal.tsx` |
| `uploadTemple` | Submit temple | `UploadTempleModal.tsx` |
| `yatraDetail` | Yatra card click | `YatraDetailModal.tsx` |
| `userProfile` | Profile click | `UserProfileModal.tsx` |
| `panchang` | Panchang widget | `PanchangModal.tsx` |
| `meditation` | Meditation card | `MeditationModal.tsx` |
| `commandPalette` | Cmd+K shortcut | `CommandPaletteModal.tsx` |
| `satvikTrace` | Product trace | `SatvikTraceModal.tsx` |
| `ecoInnovation` | Eco hub | `EcoInnovationModal.tsx` |
| `postCreation` | Create post | `PostCreationModal.tsx` |
| `panditRegistration` | Register as pandit | `PanditRegistrationModal.tsx` |
| `yatraPlan` | Plan details | `YatraPlannerModal.tsx` |
| `yatraQuote` | Request quote | `YatraQuoteModal.tsx` |
| `aiShopper` | AI Shopper button | `AIShopper.tsx` |
| `productAdmin` | Admin product edit | `ProductAdminModal.tsx` |
| `confirmation` | Confirm action | `ConfirmationModal.tsx` |
| `imageDetail` | Image zoom | `ImageDetailModal.tsx` |
| `qrCode` | Share QR | `QRShareModal.tsx` |
| `reminder` | Set reminder | `ReminderModal.tsx` |
| + 8 more admin modals | Admin CRUD | Various |

---

## 4. Animation System

### 4.1 Framer Motion Library (`motion`)

All animations use the `motion` library (Framer Motion):

| Animation Type | Usage | Duration |
|---|---|---|
| **Page Transitions** | `PageTransition.tsx` wrapper | 300ms ease |
| **Card Entry** | `CardAnimator.tsx` — staggered fade-up | 200ms per card |
| **Modal Open/Close** | Scale + opacity | 200ms spring |
| **Hover Effects** | Scale 1.02, shadow increase | 150ms |
| **Skeleton Loading** | Pulse animation | 1.5s loop |
| **Splash Screen** | Logo scale + fade | 2s total |
| **Sidebar Collapse** | Width transition | 200ms ease |
| **Toast Notifications** | Slide in from bottom | 300ms |
| **Floating Dock** | Scale on active item | 150ms spring |
| **Background Particles** | `AnimatedBackground.tsx` | Continuous |

### 4.2 Animation Variants

```typescript
// Standard card entry animation
const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

// Staggered container
const containerVariants = {
    visible: { transition: { staggerChildren: 0.05 } },
};

// Modal animation
const modalVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
};
```

---

## 5. Responsive Design

### 5.1 Breakpoints

| Breakpoint | Width | Layout |
|---|---|---|
| Mobile | < 640px | Single column, floating dock, full-width cards |
| Tablet | 640–1024px | 2-column grid, collapsible sidebar |
| Desktop | > 1024px | Sidebar + content, 3-4 column grids |

### 5.2 Responsive Patterns

| Component | Mobile | Desktop |
|---|---|---|
| **Navigation** | Floating dock (bottom) | Sidebar (left) |
| **GridView** | 1 column | 3-4 columns |
| **Cards** | Full width, stacked | Grid layout |
| **Modals** | Full screen | Centered overlay, max-width 600px |
| **Header** | Compact with hamburger | Full with search bar |
| **Admin Dashboard** | Tabs (vertical scroll) | Side panel + content |

---

## 6. Component Patterns

### 6.1 Card Pattern

Every content card follows a consistent structure:

```
┌─────────────────────────────┐
│  [Image / Gradient Header]  │  ← 200px height, object-cover
├─────────────────────────────┤
│  ○ Badge / Tag              │  ← Verification status or category
│  Title                      │  ← 16px, font-weight 600
│  Subtitle / Location        │  ← 12px, text-secondary
│                             │
│  [Metadata row]             │  ← Icons + text (cost, time, crowd)
│                             │
│  [Action Button]            │  ← Primary CTA (Book, Read, View)
└─────────────────────────────┘
```

### 6.2 Skeleton Loading Pattern

Every async content has a corresponding skeleton component:
- `TempleCardSkeleton.tsx`
- `PoojaCardSkeleton.tsx`
- `BookCardSkeleton.tsx`
- `EventCardSkeleton.tsx`
- `PanditCardSkeleton.tsx`
- `YatraCardSkeleton.tsx`

### 6.3 Toast Pattern

```
┌─────────────────────────────────────────┐
│  ✅  Booking confirmed successfully!     │  ← Auto-dismiss after 3s
└─────────────────────────────────────────┘
```

Types: `success`, `error`, `info`, `warning`

---

## 7. Internationalization (i18n) System

### 7.1 Translation Architecture

```
Language Selection (localStorage)
        │
        ▼
    config.ts exports i18n[language]
        │
        ▼
    Component reads: i18n.heroTitle, i18n.bookNow, etc.
        │
        ▼
    Content translation: fetchAndMerge(key, language)
    → Fetch base EN data
    → Fetch language overlay (e.g., temples.hi.json)
    → Merge by ID (language fields override EN)
```

### 7.2 Supported Languages

| Language | Code | Coverage |
|---|---|---|
| English | `en` | 100% (base) |
| Hindi (हिन्दी) | `hi` | 95%+ UI + content |
| Telugu (తెలుగు) | `te` | 95%+ UI + content |

### 7.3 I18n Key Count

The `I18nContent` interface defines **150+ translation keys** covering:
- Navigation labels (15 keys)
- Action buttons (25 keys)
- Form labels (30 keys)
- Status messages (20 keys)
- Feature-specific strings (60+ keys)

---

## 8. Custom Icon System

### 8.1 Icon Library

Dharma Setu uses a hybrid icon system:
- **Lucide React** — Standard UI icons (70+ icons)
- **Custom SVG Icons** — Sacred/cultural icons via `Icon.tsx` (19KB)

### 8.2 Custom Sacred Icons

| Icon | Usage |
|---|---|
| `om` | Branding, spiritual context |
| `lotus` | Meditation, purity |
| `diya` | Pooja, devotion |
| `trishul` | Shiva context |
| `conch` | Announcements, auspicious |
| `sudarshana-chakra` | Vishnu context |
| `swasthika` | Auspicious symbol |
| `gopuram` | Temple architecture |
| `gada` | Hanuman context |
| `flame` | Aarti, sacred fire |
| `cow` | Gau Seva |
| `temple` | Temple generic |

---

## 9. Key User Flows

### 9.1 Onboarding Flow

```
App Launch → Splash Screen (2s) → Welcome Flow (3 steps)
    1. "Welcome to Dharma Setu" — value proposition
    2. "Set your language" — EN / HI / TE
    3. "Create account or explore" — Register / Skip
→ Home Page
```

### 9.2 Booking Flow

```
Browse Temples/Poojas → Card Click → Detail View
→ "Book Now" CTA → Booking Modal
    → Select tier/date/time/pandit
    → Review summary
    → Confirm
→ Booking Confirmation Modal (receipt, QR)
→ Activity logged, XP awarded
```

### 9.3 AI Guru Flow

```
AI Guru Button (header) → AI Guru Modal
→ Suggested questions displayed
→ User types question → Loading animation
→ AI response with scripture references
→ Option to save insight → Bookmarks
```

---

## 10. Accessibility

| Feature | Implementation |
|---|---|
| Keyboard navigation | All interactive elements focusable |
| Screen reader | Semantic HTML, aria-labels on icons |
| Color contrast | Minimum 4.5:1 ratio for text |
| Focus indicators | Visible focus rings on tab navigation |
| Alt text | All images have descriptive alt text |
| Reduced motion | Respects `prefers-reduced-motion` media query |

---

## 11. Document Cross-References

| Document | Relevance |
|---|---|
| [03_PRD.md](./03_PRD.md) | Feature requirements |
| [06_LLD.md](./06_LLD.md) | Component internals |
| [14_USER_MANUAL.md](./14_USER_MANUAL.md) | End-user documentation |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
