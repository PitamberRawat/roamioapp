





















function pickLatLng(el) {
  if (typeof el.lat === 'number' && typeof el.lon === 'number') return { lat: el.lat, lon: el.lon };
  if (el.center && typeof el.center.lat === 'number' && typeof el.center.lon === 'number') {
    return { lat: el.center.lat, lon: el.center.lon };
  }
  return null;
}

function normalizeName(tags) {
  const n = tags?.name?.trim();
  if (n) return n;
  const brand = tags?.brand?.trim();
  if (brand) return brand;
  return '';
}

function toCategory(tags) {
  const tourism = tags?.tourism;
  const amenity = tags?.amenity;
  const natural = tags?.natural;
  const leisure = tags?.leisure;
  const shop = tags?.shop;

  if (amenity === 'restaurant' || tourism === 'restaurant') return 'restaurant';
  if (amenity === 'cafe') return 'cafe';
  if (shop) return 'shopping';

  if (natural || leisure === 'park' || tourism === 'viewpoint') return 'nature';
  if (tourism === 'attraction' || tourism === 'museum' || tourism === 'theme_park') return 'attraction';

  if (tourism === 'gallery' || tourism === 'zoo') return 'attraction';
  return null;
}

export async function fetchPoisAround(params)




{
  const radius = Math.max(2000, Math.min(25000, params.radiusMeters ?? 12000));
  const limit = Math.max(10, Math.min(50, params.limitPerBucket ?? 20));

  const { latitude, longitude } = params;

  // Overpass QL: fetch a mix of POIs around the coordinate.
  // Keep it simple + fast: nodes/ways/relations with names.
  const query = `
[out:json][timeout:25];
(
  nwr(around:${radius},${latitude},${longitude})[tourism~"^(attraction|museum|viewpoint|gallery|zoo|theme_park)$"];
  nwr(around:${radius},${latitude},${longitude})[amenity~"^(restaurant|cafe)$"];
  nwr(around:${radius},${latitude},${longitude})[shop];
  nwr(around:${radius},${latitude},${longitude})[natural];
  nwr(around:${radius},${latitude},${longitude})[leisure~"^(park|beach_resort|marina)$"];
);
out center ${limit * 6};
`;

  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      Accept: 'application/json',
      'User-Agent': 'Roamio/0.0.1 (mobile)'
    },
    body: `data=${encodeURIComponent(query)}`
  });

  const raw = await res.text();
  if (!res.ok) throw new Error(`Overpass HTTP ${res.status} • ${raw.slice(0, 500)}`);

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`Overpass returned non-JSON • ${raw.slice(0, 500)}`);
  }

  const pois = [];
  for (const el of data.elements ?? []) {
    const ll = pickLatLng(el);
    if (!ll) continue;
    const name = normalizeName(el.tags);
    if (!name) continue;
    const category = toCategory(el.tags);
    if (!category) continue;

    const id = `${el.type}_${el.id}`;
    const address = el.tags?.['addr:full'] ?? el.tags?.['addr:street'] ?? el.tags?.['addr:city'];

    pois.push({
      id,
      name,
      category,
      latitude: ll.lat,
      longitude: ll.lon,
      address
    });
  }

  // De-dupe by name (basic) and cap by bucket.
  const seen = new Set();
  const byCat = new Map();
  for (const p of pois) {
    const key = `${p.category}:${p.name.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const arr = byCat.get(p.category) ?? [];
    arr.push(p);
    byCat.set(p.category, arr);
  }

  const out = [];
  const order = ['attraction', 'nature', 'cafe', 'restaurant', 'shopping', 'hidden_gem'];
  for (const cat of order) {
    const arr = byCat.get(cat) ?? [];
    out.push(...arr.slice(0, limit));
  }

  // If Overpass didn't yield "hidden gems", we treat some nature/attractions as hidden_gem later.
  return out;
}