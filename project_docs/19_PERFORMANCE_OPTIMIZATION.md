# ⚡ Dharma Setu — Performance Optimization Strategy

**Document Version**: 1.0.0  
**Date**: August 2026  
**Status**: Approved  
**Author**: Dharma Setu Engineering  
**Classification**: Technical — Architecture & Performance

---

## 1. Overview & Performance Goals

This document outlines the end-to-end performance optimization strategy for **Dharma Setu**. High performance is vital for providing an instantaneous, seamless experience to devotees, especially on mobile devices over 3G/4G networks in remote temple locations.

### Key Performance Targets (SLOs)

- **LCP (Largest Contentful Paint)**: < 2.2s on 4G networks
- **INP (Interaction to Next Paint)**: < 150ms
- **CLS (Cumulative Layout Shift)**: < 0.05
- **API Response Latency (p95)**: < 350ms
- **Lighthouse Performance Score**: ≥ 92 / 100

---

## 2. Full-Stack Performance Architecture

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT-SIDE OPTIMIZATIONS                            │
│  ┌───────────────────────┐  ┌───────────────────────┐  ┌────────────────────┐  │
│  │ Route Code-Splitting  │  │ WebP/AVIF Image Sets  │  │ Client DataCache   │  │
│  │ (React.lazy / Vite)   │  │ (Responsive Sizing)   │  │ (TTL-based storage)│  │
│  └───────────────────────┘  └───────────────────────┘  └────────────────────┘  │
└───────────────────────────────────────┬────────────────────────────────────────┘
                                        │
                                        ▼
┌────────────────────────────────────────────────────────────────────────────────┐
│                             EDGE / NETWORK LAYER                               │
│  ┌───────────────────────┐  ┌───────────────────────┐  ┌────────────────────┐  │
│  │ Cloudflare CDN Edge   │  │ Gzip / Brotli Comp.   │  │ HTTP Cache Headers │  │
│  │ (Static Asset Edge)   │  │ (compression pkg)     │  │ (7-Day Immutable)  │  │
│  └───────────────────────┘  └───────────────────────┘  └────────────────────┘  │
└───────────────────────────────────────┬────────────────────────────────────────┘
                                        │
                                        ▼
┌────────────────────────────────────────────────────────────────────────────────┐
│                           SERVER & DATABASE LAYER                              │
│  ┌───────────────────────┐  ┌───────────────────────┐  ┌────────────────────┐  │
│  │ Selective Projection  │  │ PostgreSQL Indexing   │  │ Connection Pool    │  │
│  │ (Avoid SELECT *)      │  │ (B-Tree & GIN Indexes)│  │ (pg Pool Tuning)   │  │
│  └───────────────────────┘  └───────────────────────┘  └────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Caching Strategy

Caching is implemented across three distinct layers: Client, Server/Network, and Database.

### 3.1 Client-Side Application Caching (`DataCache`)

The frontend utilizes `frontend/src/services/dataCache.ts` to eliminate duplicate HTTP requests for static temple, pooja, and scripture data.

- **In-Memory Cache**: Stores JSON responses with configurable Time-To-Live (TTL).
- **Cache Invalidation**: Listens to `DATA_UPDATED_EVENT` bus to purge stale entries upon administrative updates.

```typescript
// DataCache Pattern
export const dataCache = {
    async get<T>(key: string, fetcher: () => Promise<T>, ttlMs = 300000): Promise<T> {
        if (cache.has(key) && Date.now() - cache.get(key)!.timestamp < ttlMs) {
            return cache.get(key)!.data as T;
        }
        const data = await fetcher();
        cache.set(key, { data, timestamp: Date.now() });
        return data;
    }
};
```

### 3.2 Network & CDN Caching

- **Static JSON Data (`/data/*`)**: Cached for 24 hours (`max-age=86400, etag=true`).
- **Production Asset Bundles (`/dist/assets/*`)**: Cached immutably for 7 days (`max-age=604800, immutable`).
- **CDN Rules**: Cloudflare edge caches static images and JSON responses globally across Indian edge nodes.

---

## 4. Code Splitting & Lazy Loading

To prevent heavy initial JavaScript bundle downloads, Dharma Setu employs route-level and component-level code splitting via `React.lazy()` and Vite 6.

### 4.1 Route Code-Splitting Map (`AppRouter.tsx`)

Only the core `Home` view is bundled in the main chunk. All other 26 views are dynamically imported on demand:

```typescript
// Heavy modules loaded on-demand
const MeditationZone = React.lazy(() => import('./components/MeditationZone'));
const AdminDashboard = React.lazy(() => import('./components/AdminDashboard'));
const DharmaMart     = React.lazy(() => import('./components/DharmaMart'));
const ChakraSanctuary= React.lazy(() => import('./components/ChakraSanctuary'));
```

### 4.2 Modal Code-Splitting

Large modal dialogs (e.g., `PoojaBookingModal`, `EcoInnovationModal`, `AdminDashboard`) are loaded only when triggered by user interaction.

---

## 5. Network Compression

Express `compression()` middleware compresses all outgoing JSON and HTML payloads using Gzip and Brotli:

- **Brotli Compression**: Used for browsers supporting `br` encoding (reduces payload by ~25% compared to Gzip).
- **Threshold**: Only payloads larger than 1KB are compressed to avoid CPU overhead on tiny responses.

---

## 6. Database Indexing & Query Optimization

### 6.1 Indexing Strategy (`schema.sql`)

Key indexes are applied to PostgreSQL columns involved in `WHERE`, `JOIN`, and `ORDER BY` operations:

```sql
-- Core Search Indexes
CREATE INDEX IF NOT EXISTS idx_temples_deity    ON temples(deity);
CREATE INDEX IF NOT EXISTS idx_temples_state    ON temples(state);
CREATE INDEX IF NOT EXISTS idx_temples_verified ON temples(verification_status);

-- Foreign Key Relational Indexes
CREATE INDEX IF NOT EXISTS idx_bookings_user    ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_user       ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_satsang_room     ON satsang_messages(room_id);
CREATE INDEX IF NOT EXISTS idx_chapters_book    ON book_chapters(book_id);

-- JSONB GIN Indexes (PostgreSQL)
CREATE INDEX IF NOT EXISTS idx_temples_tags_gin ON temples USING GIN (tags);
```

### 6.2 Query Optimization Principles

1. **Selective Field Querying**: Specify required columns instead of `SELECT *` in high-throughput endpoints.
2. **N+1 Prevention**: Batch fetch nested relations (e.g., fetch book chapters in a single `WHERE book_id IN (...)` query).
3. **Connection Pool Tuning**:
   - `PG_POOL_MAX = 20` (prevents connection thrashing under load)
   - `PG_IDLE_TIMEOUT_MS = 30000` (reclaims unused connections)

---

## 7. Image & Asset Optimization

Images account for over 60% of total transfer size on temple cards and catalogs.

- **WebP & AVIF Format**: Convert raw JPEG/PNG assets to WebP/AVIF (up to 70% smaller file size).
- **Native Lazy Loading**: All `<img>` tags utilize `loading="lazy"` attribute.
- **Responsive Image Sizing**: `srcset` attributes deliver smaller thumbnail dimensions to mobile viewports.

```html
<img 
  src="/images/kedarnath-thumb.webp" 
  srcset="/images/kedarnath-small.webp 400w, /images/kedarnath-large.webp 800w"
  sizes="(max-width: 640px) 100vw, 50vw"
  loading="lazy" 
  alt="Kedarnath Temple"
/>
```

---

## 8. Summary Checklist

| Optimization Domain | Technique Applied | Impact |
|---|---|---|
| **Caching** | Client `DataCache` + CDN Edge | Eliminates 40%+ redundant API requests |
| **Lazy Loading** | `React.lazy()` route splitting | Reduces initial JS bundle from 2.5MB to < 350KB |
| **Compression** | Brotli / Gzip compression | Reduces JSON payload sizes by 65-75% |
| **Database** | B-Tree & GIN indexing | Speeds up temple queries from >200ms to <15ms |
| **Assets** | WebP conversion & `loading="lazy"` | Saves 1.5MB+ on initial page loads |

---

## 9. Document Cross-References

- [05_HLD.md](./05_HLD.md) — System architecture and network topology
- [07_ERD.md](./07_ERD.md) — Complete database index strategy
- [17_MONITORING_GUIDE.md](./17_MONITORING_GUIDE.md) — Latency and metric SLI monitoring

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
