/**
 * dataCache — Stale-While-Revalidate cache with TTL, background refresh,
 * request deduplication, and storage quota guard.
 *
 * Strategy per key:
 *   1. Return in-memory value instantly (< 1 ms)
 *   2. If data is stale (age > TTL) kick off a background revalidation
 *   3. If data is missing from memory, check localStorage, then network
 *   4. All concurrent callers for the same key share one in-flight promise
 */

export const DATA_UPDATED_EVENT = 'dharma-setu-data-updated';

// ─── Types ────────────────────────────────────────────────────────────────────

interface CacheEntry<T = unknown> {
  data: T[];
  fetchedAt: number;   // epoch ms
}

interface InFlightEntry<T = unknown> {
  promise: Promise<T[]>;
  startedAt: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

/** How long data is considered fresh before a background refresh kicks in (ms) */
const TTL_MS: Record<string, number> = {
  temples:    5  * 60 * 1000,  // 5 min  – rarely changes
  poojas:     5  * 60 * 1000,
  yatras:     5  * 60 * 1000,
  events:     2  * 60 * 1000,  // 2 min  – may change on event day
  pandits:    5  * 60 * 1000,
  festivals:  10 * 60 * 1000,  // 10 min – seasonal
  products:   5  * 60 * 1000,
  books:      15 * 60 * 1000,  // 15 min – near-static
  _default:   5  * 60 * 1000,
};

const getTTL = (key: string) =>
  TTL_MS[key.split('.')[0]] ?? TTL_MS._default;

/** localStorage namespace */
const LS_PREFIX = 'ds-cache-';

/** Cache schema version — bump to bust all stale keys */
const CACHE_VERSION = 'v12';

const STORAGE_SIZE_LIMIT_BYTES = 200_000;   // 200 KB per key
const MAX_CHAT_MESSAGES        = 500;

// ─── In-memory stores ────────────────────────────────────────────────────────

const mem   = new Map<string, CacheEntry>();
const inflight = new Map<string, InFlightEntry>();

// ─── Boot: bust stale schema versions ─────────────────────────────────────────

(function bustOnVersionChange() {
  if (localStorage.getItem('ds-cache-version') === CACHE_VERSION) return;
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k?.startsWith(LS_PREFIX)) keysToRemove.push(k);
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));
  localStorage.setItem('ds-cache-version', CACHE_VERSION);
})();

// ─── Helpers ─────────────────────────────────────────────────────────────────

function dispatch(key: string) {
  window.dispatchEvent(
    new CustomEvent(DATA_UPDATED_EVENT, { detail: { key } })
  );
}

function lsKey(key: string) {
  return `${LS_PREFIX}${key}`;
}

/** Strip large data before writing to localStorage. */
function prepareForStorage(key: string, data: unknown[]): unknown[] {
  const base = key.split('.')[0];

  if (base === 'users') {
    return data.map((u: any) => {
      if (
        typeof u?.avatarUrl === 'string' &&
        u.avatarUrl.startsWith('data:image') &&
        u.avatarUrl.length > 50_000
      ) {
        const { avatarUrl: _dropped, ...rest } = u;
        return rest;
      }
      return u;
    });
  }

  if (base === 'chat_messages' && data.length > MAX_CHAT_MESSAGES) {
    return data.slice(-MAX_CHAT_MESSAGES);
  }

  return data;
}

function writeToStorage(key: string, data: unknown[]): void {
  try {
    const safe = prepareForStorage(key, data);
    const serialised = JSON.stringify({ data: safe, fetchedAt: Date.now() });
    if (serialised.length > STORAGE_SIZE_LIMIT_BYTES) {
      console.warn(`[dataCache] ${key} exceeds storage limit — skipping localStorage write`);
      return;
    }
    localStorage.setItem(lsKey(key), serialised);
  } catch (err) {
    if (
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED')
    ) {
      throw new Error(
        'Storage limit reached. Please clear browser data or reduce image sizes.'
      );
    }
    throw err;
  }
}

function readFromStorage<T>(key: string): CacheEntry<T> | null {
  try {
    const raw = localStorage.getItem(lsKey(key));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Support both old bare-array format and new { data, fetchedAt } format
    if (Array.isArray(parsed)) {
      return { data: parsed as T[], fetchedAt: 0 };
    }
    if (parsed && Array.isArray(parsed.data)) {
      return { data: parsed.data as T[], fetchedAt: parsed.fetchedAt ?? 0 };
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchFromNetwork<T>(staticPath: string): Promise<T[]> {
  const res = await fetch(staticPath);
  if (!res.ok) throw new Error(`[dataCache] fetch failed: ${staticPath} (${res.status})`);
  let text = await res.text();
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1); // strip BOM
  return JSON.parse(text) as T[];
}

function deepClone<T>(data: T[]): T[] {
  // structuredClone is faster than JSON round-trip in modern browsers
  if (typeof structuredClone === 'function') return structuredClone(data);
  return JSON.parse(JSON.stringify(data));
}

// ─── Background revalidation ─────────────────────────────────────────────────

function revalidateInBackground(key: string, staticPath: string): void {
  // Avoid duplicate in-flight revalidations
  if (inflight.has(key)) return;

  const promise = fetchFromNetwork(staticPath)
    .then(fresh => {
      mem.set(key, { data: fresh, fetchedAt: Date.now() });
      writeToStorage(key, fresh);
      dispatch(key);
      return fresh;
    })
    .catch(err => {
      console.warn(`[dataCache] background revalidation failed for ${key}:`, err);
      return mem.get(key)?.data ?? [];
    })
    .finally(() => inflight.delete(key));

  inflight.set(key, { promise, startedAt: Date.now() });
}

// ─── Public API ───────────────────────────────────────────────────────────────

export const dataCache = {
  /**
   * Get data for `storageKey`.
   *
   * - Returns instantly from memory if available (stale-while-revalidate).
   * - Kicks off a background refresh when stale.
   * - Falls back to localStorage, then network on cold start.
   * - Deduplicates concurrent fetches for the same key.
   */
  async get<T>(storageKey: string, staticPath: string): Promise<T[]> {
    const now = Date.now();
    const ttl = getTTL(storageKey);

    // 1. Hot path: in-memory hit
    const memEntry = mem.get(storageKey) as CacheEntry<T> | undefined;
    if (memEntry) {
      if (now - memEntry.fetchedAt > ttl) {
        // Stale — serve immediately, refresh in background
        revalidateInBackground(storageKey, staticPath);
      }
      return deepClone(memEntry.data);
    }

    // 2. Already fetching? Piggyback on the in-flight request
    const existing = inflight.get(storageKey) as InFlightEntry<T> | undefined;
    if (existing) return deepClone(await existing.promise);

    // 3. Cold start — check localStorage first
    const lsEntry = readFromStorage<T>(storageKey);
    if (lsEntry) {
      mem.set(storageKey, lsEntry);
      if (now - lsEntry.fetchedAt > ttl) {
        revalidateInBackground(storageKey, staticPath);
      }
      return deepClone(lsEntry.data);
    }

    // 4. Fetch from network (deduplicated)
    const fetchPromise = fetchFromNetwork<T>(staticPath).then(data => {
      const entry: CacheEntry<T> = { data, fetchedAt: Date.now() };
      mem.set(storageKey, entry);
      writeToStorage(storageKey, data);
      return data;
    });

    inflight.set(storageKey, { promise: fetchPromise, startedAt: now });
    try {
      const data = await fetchPromise;
      return deepClone(data);
    } finally {
      inflight.delete(storageKey);
    }
  },

  /**
   * Overwrite data for `storageKey` in memory + localStorage.
   * Dispatches DATA_UPDATED_EVENT so all subscribed components re-render.
   */
  set<T>(storageKey: string, data: T[]): void {
    const entry: CacheEntry<T> = { data, fetchedAt: Date.now() };
    mem.set(storageKey, entry);
    writeToStorage(storageKey, data);
    dispatch(storageKey);
  },

  /**
   * Drop a key from memory + localStorage, forcing a fresh fetch next time.
   */
  invalidate(storageKey: string): void {
    mem.delete(storageKey);
    inflight.delete(storageKey);
    localStorage.removeItem(lsKey(storageKey));
    dispatch(storageKey);
  },

  /**
   * Peek at cached data synchronously — returns undefined if not loaded yet.
   * Useful for optimistic UI without triggering a fetch.
   */
  peek<T>(storageKey: string): T[] | undefined {
    const entry = mem.get(storageKey) as CacheEntry<T> | undefined;
    return entry ? deepClone(entry.data) : undefined;
  },

  /**
   * Returns true if the entry is in memory and still within its TTL.
   */
  isFresh(storageKey: string): boolean {
    const entry = mem.get(storageKey);
    if (!entry) return false;
    return Date.now() - entry.fetchedAt < getTTL(storageKey);
  },
};
