import axios from 'axios';
import { UNSPLASH_ACCESS_KEY } from '@env';

function normalizeDestinationForUnsplash(input) {
  const raw = String(input ?? '').trim();
  if (!raw) return '';

  // If the user selected an autocomplete suggestion from Nominatim, it often contains:
  // - postal/pincode numbers
  // - long “City, Region, Country” chains
  // Unsplash search works best with shorter, human place names.
  const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
  const cityPart = parts[0] ?? raw;
  const countryPart = parts.length >= 2 ? parts[parts.length - 1] : '';

  // Prefer “city + country”, so results remain meaningful even for partial city names.
  let q = [cityPart, countryPart].filter(Boolean).join(', ');

  // Remove common postal code patterns (5–6 digits).
  q = q.replace(/\b\d{5,6}\b/g, '');

  // Remove “PIN / Pincode / Postal” tokens if present.
  q = q.replace(/\b(pin(?:code)?|postal(?:\s*code)?|zipcode|zip)\b\.?\s*:?\s*\d{5,6}/gi, '');

  // Remove leftover punctuation but keep hyphens.
  q = q.replace(/[()]/g, ' ');
  q = q.replace(/[^a-zA-Z0-9\s\-]/g, ' ');

  // Collapse spaces and trim.
  q = q.replace(/\s+/g, ' ').trim();

  if (q.length === 0) {
    // Fallback: remove digits from the raw, then trim.
    return raw.replace(/\b\d{5,6}\b/g, '').replace(/\s+/g, ' ').trim();
  }

  // Avoid extremely long queries (reduces “no results” risk + prevents API errors).
  if (q.length > 90) q = q.slice(0, 90).trim();

  return q;
}

export async function fetchUnsplashCoverUrl(query) {
  const key = (UNSPLASH_ACCESS_KEY ?? '').trim();
  if (!key) {
    if (__DEV__) console.warn('[unsplash] UNSPLASH_ACCESS_KEY missing (check .env.example + restart Metro).');
    return null;
  }

  const normalized = normalizeDestinationForUnsplash(query);
  if (!normalized) return null;

  // Try a couple increasingly-broad candidates (still capped, still “place-like”).
  const candidates = [
    normalized,
    // If the normalized query got country appended, try city-only as a fallback.
    normalized.split(',')[0]?.trim(),
  ].filter(Boolean);

  for (let i = 0; i < candidates.length; i++) {
    const q = candidates[i];
    if (!q) continue;

    // 🔀 Random page (1–10) to avoid repeating the same image.
    const randomPage = Math.floor(Math.random() * 10) + 1;

    try {
      const resp = await axios.get('https://api.unsplash.com/search/photos', {
        timeout: 12000,
        headers: { Authorization: `Client-ID ${key}`, 'Accept-Version': 'v1' },
        params: {
          query: q, // ✅ sanitized destination query
          page: randomPage, // ✅ random page
          per_page: 10, // ✅ fetch multiple results
          orientation: 'landscape',
          order_by: 'latest',
          content_filter: 'high'
        }
      });

      const results = resp.data?.results ?? [];
      if (!results.length) continue;

      // 🎲 Pick random image from results
      const randomIndex = Math.floor(Math.random() * results.length);
      const selected = results[randomIndex];

      const url = selected?.urls?.regular ?? selected?.urls?.small ?? null;
      const id = selected?.id ?? null;
      const blurHash = selected?.blur_hash ?? null;

      if (!url || !id) continue;

      return {
        id,
        url,
        blurHash,
        authorName: selected?.user?.name,
        authorLink: selected?.user?.links?.html
      };
    } catch (e) {
      if (__DEV__) {
        const err = e;
        console.warn('[unsplash] cover fetch failed', {
          message: err?.message,
          status: err?.response?.status,
          query: q
        });
      }
      // Best-effort: try the next candidate.
      continue;
    }
  }

  return null;
}