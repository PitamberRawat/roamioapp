import { kvGet, kvRemove, kvSet } from '@utils/sqliteKV';

// NOTE: This is intentionally async at the DB layer. For legacy call sites that expect sync
// access, we keep a small in-memory cache. Writes are persisted to SQLite in the background.
const memoryCache = new Map();

export const storage = {
  getString: (key) => {
    const k = String(key);
    if (memoryCache.has(k)) return memoryCache.get(k);
    // Kick off async read to warm the cache for next time.
    void kvGet(k).then((v) => {
      if (v != null) memoryCache.set(k, v);
    });
    return null;
  },
  set: (key, value) => {
    const k = String(key);
    const v = String(value);
    memoryCache.set(k, v);
    void kvSet(k, v);
  },
  removeItem: (key) => {
    const k = String(key);
    memoryCache.delete(k);
    void kvRemove(k);
  }
};
