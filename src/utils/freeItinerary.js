


function dateAddDays(dateISO, days) {
  const d = new Date(dateISO);
  d.setDate(d.getDate() + days);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function daysBetween(startISO, endISO) {
  const ms = new Date(endISO).getTime() - new Date(startISO).getTime();
  return Math.max(1, Math.round(ms / (24 * 60 * 60 * 1000)));
}

function pick(arr, idx) {
  if (arr.length === 0) return null;
  return arr[idx % arr.length] ?? null;
}

function stableShuffle(arr, seed) {
  const out = [...arr];
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor(s / 233280 * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function buildItineraryFromPois(params)





{
  // Keep OSM fallback aligned with the AI tiers: allow up to 14 days.
  const dayCount = Math.min(14, daysBetween(params.startDate, params.endDate) + 1);
  const seed = params.tripId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);

  const attractions = stableShuffle(params.pois.filter((p) => p.category === 'attraction'), seed + 1);
  const nature = stableShuffle(params.pois.filter((p) => p.category === 'nature'), seed + 2);
  const cafes = stableShuffle(params.pois.filter((p) => p.category === 'cafe'), seed + 3);
  const restaurants = stableShuffle(params.pois.filter((p) => p.category === 'restaurant'), seed + 4);
  const shopping = stableShuffle(params.pois.filter((p) => p.category === 'shopping'), seed + 5);

  const itinerary = [];

  for (let d = 0; d < dayCount; d++) {
    const dayNumber = d + 1;
    const dayId = `day_${params.tripId}_${dayNumber}`;

    const morning = pick(nature.length ? nature : attractions, d);
    const afternoon = pick(attractions.length ? attractions : shopping, d + 1);
    const snack = pick(cafes, d);
    const dinner = pick(restaurants, d);

    const chosen = [morning, snack, afternoon, dinner].filter(Boolean);

    const stops = chosen.map((p, idx) => {
      const order = idx + 1;
      const timeSlot =
      order === 1 ? 'morning' : order === 2 ? 'afternoon' : order === 3 ? 'afternoon' : 'evening';

      return {
        id: `stop_${params.tripId}_${dayNumber}_${order}`,
        dayId,
        order,
        name: p.name,
        category: p.category,
        description:
        p.category === 'restaurant' ?
        'Try a local specialty and keep it unhurried. Ask what’s freshest today.' :
        p.category === 'cafe' ?
        'A relaxed break—great spot to recharge and plan your next move.' :
        p.category === 'nature' ?
        'Slow down and enjoy the outdoors. Bring water and take your time.' :
        'Explore at your own pace and capture a few moments along the way.',
        address: p.address ?? `${params.destination}`,
        coordinates: { latitude: p.latitude, longitude: p.longitude },
        imageUrl: '',
        estimatedDuration: p.category === 'restaurant' ? 75 : p.category === 'cafe' ? 45 : 90,
        estimatedCost: p.category === 'restaurant' ? 1200 : p.category === 'cafe' ? 350 : 0,
        timeSlot,
        transportFromPrevious:
        order === 1 ?
        undefined :
        {
          mode: 'taxi',
          durationMinutes: 20,
          distanceKm: 6
        },
        isVisited: false,
        userNotes: ''
      };
    });

    itinerary.push({
      id: dayId,
      tripId: params.tripId,
      dayNumber,
      date: dateAddDays(params.startDate, d),
      theme: dayNumber === 1 ? 'Settle in + explore' : dayNumber % 2 === 0 ? 'Nature + local bites' : 'Highlights + markets',
      stops
    });
  }

  return itinerary;
}