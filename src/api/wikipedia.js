import { storage } from '@utils/storage';

const WIKI_REST_BASE = 'https://en.wikipedia.org/api/rest_v1';
const WIKI_API_BASE = 'https://en.wikipedia.org/w/api.php';

const DEFAULT_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function normalizeImageUrl(url) {
  const u = typeof url === 'string' ? url.trim() : '';
  if (!u) return null;
  if (u.startsWith('//')) return `https:${u}`;
  return u;
}

function isProbablyUnsupportedImage(url) {
  const u = String(url ?? '').toLowerCase();
  // React Native Image does not support SVG remote URLs.
  return u.endsWith('.svg') || u.includes('.svg?') || u.includes('.svg/');
}

function pickBestImageUrl(primary, fallback) {
  const a = normalizeImageUrl(primary);
  const b = normalizeImageUrl(fallback);
  if (a && !isProbablyUnsupportedImage(a)) return a;
  if (b && !isProbablyUnsupportedImage(b)) return b;
  return null;
}

function normalizeKey(s) {
  return String(s ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .slice(0, 180);
}

function cacheGet(key) {
  const raw = storage.getString(key);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const ts = Number(parsed.ts);
    if (!Number.isFinite(ts)) return null;
    if (Date.now() - ts > (parsed.ttlMs ?? DEFAULT_TTL_MS)) return null;
    return parsed.data ?? null;
  } catch {
    return null;
  }
}

function cacheSet(key, data, ttlMs = DEFAULT_TTL_MS) {
  try {
    storage.set(key, JSON.stringify({ ts: Date.now(), ttlMs, data }));
  } catch {
    // Best-effort cache only.
  }
}

function encodeTitle(title) {
  // REST API expects the title in the path. Underscores are ok but encodeURIComponent is safest.
  return encodeURIComponent(String(title ?? '').trim().replace(/\s+/g, '_'));
}

async function fetchSummaryByTitle(title) {
  const safe = String(title ?? '').trim();
  if (!safe) return null;

  const url = `${WIKI_REST_BASE}/page/summary/${encodeTitle(safe)}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      // Wikipedia REST API is fine without UA, but sending one helps.
      'User-Agent': 'Roamio/0.0.1 (mobile)',
    },
  });

  if (res.status === 404) return null;

  const raw = await res.text();
  if (!res.ok) {
    // Treat non-404 errors as transient: don't throw hard, just skip enrichment.
    return null;
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }

  const extract = typeof data.extract === 'string' ? data.extract.trim() : '';
  // Prefer thumbnail first (usually PNG/JPG). `originalimage` is often SVG and won't render in RN.
  const image = pickBestImageUrl(
    typeof data.thumbnail?.source === 'string' ? data.thumbnail.source : null,
    typeof data.originalimage?.source === 'string' ? data.originalimage.source : null
  );

  return {
    title: data.title ?? safe,
    description: extract || null,
    image,
    url:
      typeof data.content_urls?.desktop?.page === 'string'
        ? data.content_urls.desktop.page
        : null,
  };
}

async function fetchPageImageByTitle(title) {
  const t = String(title ?? '').trim();
  if (!t) return null;

  const url =
    `${WIKI_API_BASE}?` +
    new URLSearchParams({
      action: 'query',
      format: 'json',
      titles: t,
      prop: 'pageimages',
      piprop: 'original|thumbnail',
      // Larger thumbnail for better on-device display. (Avoids SVG originals.)
      pithumbsize: '1200',
      redirects: '1'
    }).toString();

  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'Roamio/0.0.1 (mobile)' }
  });
  if (!res.ok) return null;

  let data;
  try {
    data = await res.json();
  } catch {
    return null;
  }

  const pages = data?.query?.pages;
  if (!pages || typeof pages !== 'object') return null;
  const firstPage = Object.values(pages)[0];
  // Prefer thumbnail to avoid SVG originals.
  return pickBestImageUrl(
    typeof firstPage?.thumbnail?.source === 'string' ? firstPage.thumbnail.source : null,
    typeof firstPage?.original?.source === 'string' ? firstPage.original.source : null
  );
}

async function searchBestTitle(query) {
  const q = String(query ?? '').trim();
  if (!q) return null;

  const url =
    `${WIKI_API_BASE}?` +
    new URLSearchParams({
      action: 'opensearch',
      search: q,
      limit: '1',
      namespace: '0',
      format: 'json',
    }).toString();

  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'Roamio/0.0.1 (mobile)' },
  });
  if (!res.ok) return null;

  let data;
  try {
    data = await res.json();
  } catch {
    return null;
  }

  // Response shape: [searchTerm, [titles], [descriptions], [urls]]
  const titles = Array.isArray(data?.[1]) ? data[1] : [];
  const first = titles[0];
  return typeof first === 'string' && first.trim() ? first.trim() : null;
}

/**
 * Fetch a Wikipedia summary for a place, best-effort.
 *
 * - Uses cache (SQLite KV) to avoid repeated network calls.
 * - Tries direct REST summary fetch first.
 * - If not found, runs an OpenSearch query and retries with the best title.
 *
 * @param {string} placeName
 * @param {{ context?: string, ttlMs?: number }} [options]
 * @returns {Promise<{title: string, description: string|null, image: string|null, url: string|null} | null>}
 */
export async function getPlaceSummary(placeName, options) {
  const place = String(placeName ?? '').trim();
  if (!place) return null;

  const context = String(options?.context ?? '').trim();
  const ttlMs = options?.ttlMs ?? DEFAULT_TTL_MS;

  // v3: prefer thumbnails (avoid SVG) so RN Image can render; bump key so old cached entries refresh.
  const cacheKey = `wiki_summary_v3:${normalizeKey(place)}:${normalizeKey(context)}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  // Try direct title first (fast path).
  const direct = await fetchSummaryByTitle(place);
  if (direct) {
    // Prefer higher-res pageimages thumbnail (when available).
    const hiRes = await fetchPageImageByTitle(direct.title);
    if (hiRes) direct.image = hiRes;
    cacheSet(cacheKey, direct, ttlMs);
    return direct;
  }

  // Improve match using destination context (city/country).
  const query = context ? `${place} ${context}` : place;
  const bestTitle = await searchBestTitle(query);
  if (!bestTitle) {
    cacheSet(cacheKey, null, Math.min(ttlMs, 6 * 60 * 60 * 1000)); // cache null briefly
    return null;
  }

  const resolved = await fetchSummaryByTitle(bestTitle);
  if (resolved) {
    const hiRes = await fetchPageImageByTitle(resolved.title);
    if (hiRes) resolved.image = hiRes;
  }
  cacheSet(cacheKey, resolved ?? null, resolved ? ttlMs : Math.min(ttlMs, 6 * 60 * 60 * 1000));
  return resolved ?? null;
}

