
export async function searchPlaces(query, limit = 6) {
  const q = query.trim();
  if (!q) return [];

  const url =
  `https://nominatim.openstreetmap.org/search?` +
  new URLSearchParams({
    q,
    format: 'json',
    limit: String(Math.max(1, Math.min(15, limit))),
    addressdetails: '0'
  }).toString();

  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      // Nominatim usage policy prefers identifiable UA; many environments ignore this,
      // but sending it is still better than nothing.
      'User-Agent': 'Roamio/0.0.1 (mobile)'
    }
  });

  const raw = await res.text();
  if (!res.ok) throw new Error(`Place search HTTP ${res.status} • ${raw.slice(0, 300)}`);

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`Place search returned non-JSON • ${raw.slice(0, 300)}`);
  }

  return (data ?? []).
  filter((r) => r?.lat && r?.lon).
  map((r) => ({
    latitude: Number(r.lat),
    longitude: Number(r.lon),
    displayName: r.display_name,
    type: r.type,
    importance: r.importance
  })).
  filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
}

export async function geocodeDestination(destination)



{
  const q = destination.trim();
  if (!q) throw new Error('Destination is empty');

  const url =
  `https://nominatim.openstreetmap.org/search?` +
  new URLSearchParams({
    q,
    format: 'json',
    limit: '1',
    addressdetails: '0'
  }).toString();

  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      // Nominatim usage policy prefers identifiable UA; many environments ignore this,
      // but sending it is still better than nothing.
      'User-Agent': 'Roamio/0.0.1 (mobile)'
    }
  });

  const raw = await res.text();
  if (!res.ok) throw new Error(`Geocoding HTTP ${res.status} • ${raw.slice(0, 300)}`);

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`Geocoding returned non-JSON • ${raw.slice(0, 300)}`);
  }

  const first = data?.[0];
  if (!first?.lat || !first?.lon) throw new Error('No geocoding results');

  return {
    latitude: Number(first.lat),
    longitude: Number(first.lon),
    displayName: first.display_name
  };
}