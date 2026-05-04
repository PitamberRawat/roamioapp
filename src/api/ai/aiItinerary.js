

import { buildItineraryFromPois } from '@utils/freeItinerary';
import { geocodeDestination } from '@api/nominatim';
import { fetchPoisAround } from '@api/overpass';

import { generateWithGroq } from './groq';
import { generateWithOpenRouter } from './openRouter';
import { generateWithOllama } from './ollama';
import { GROQ_API_KEY, OPENROUTER_API_KEY, OLLAMA_BASE_URL } from '@env';
import { getPlaceSummary } from '@api/wikipedia';

const SYSTEM_PROMPT = `You are an expert travel planner.
Always respond with ONLY valid JSON — no markdown, no explanation, no backticks.
Your JSON must exactly match the schema provided in the user's message.`;

function daysCount(input) {
  const ms = new Date(input.endDate).getTime() - new Date(input.startDate).getTime();
  const d = Math.max(1, Math.round(ms / (24 * 60 * 60 * 1000)) + 1);
  return Math.min(14, d);
}

function buildPrompt(input) {
  const days = daysCount(input);
  const travelStyles = input.travelStyles.join(', ');
  return `
Create a detailed ${days}-day itinerary for ${input.destination}.

Trip details that MUST be followed exactly:
- Destination: ${input.destination}
- Total days required: ${days}
- Start date: ${input.startDate}
- End date: ${input.endDate}
- Travel style: ${travelStyles}
- Group: ${input.groupSize} ${input.groupType}
- Budget: ${input.budgetLevel} (${input.budgetAmount} ${input.currency} total)

Critical rules:
- Return exactly ${days} day objects in the "days" array. Do not return fewer or more days.
- Day numbers must be sequential from 1 to ${days}.
- Dates must cover every day from ${input.startDate} through ${input.endDate} inclusively with no gaps.
- The itinerary must clearly reflect this traveler profile: ${input.groupSize} ${input.groupType}, style ${travelStyles}, total budget ${input.budgetAmount} ${input.currency}, budget tier ${input.budgetLevel}.
- Estimated costs must be realistic for the destination and fit the total trip budget in ${input.currency}.
- Adapt pacing, stop choice, and transport to the group type and group size.
- If the destination is broad, choose the most likely tourist area and keep all recommendations geographically coherent.
- Use real places and realistic travel times.

Return ONLY this exact JSON structure:
{
  "days": [
    {
      "dayNumber": 1,
      "date": "YYYY-MM-DD",
      "theme": "short evocative theme for the day",
      "stops": [
        {
          "order": 1,
          "name": "Place name",
          "category": "attraction|restaurant|cafe|nature|hidden_gem|shopping|accommodation",
          "description": "2-3 engaging sentences about this place",
          "address": "Full address",
          "latitude": 0.0000,
          "longitude": 0.0000,
          "estimatedDurationMinutes": 60,
          "estimatedCostLocal": 0,
          "timeSlot": "morning|afternoon|evening",
          "transportFromPrevious": {
            "mode": "walk|taxi|metro|bus|tuk-tuk",
            "durationMinutes": 10,
            "distanceKm": 0.5
          },
          "insiderTip": "One practical tip locals know"
        }
      ]
    }
  ]
}

Guidelines:
- 4-6 stops per day, realistic timing
- Mix famous spots with hidden gems
- Match stops closely to travel style: ${travelStyles}
- Cluster stops geographically to minimize travel time
- Include at least 1 local food experience per day
- Use real, accurate GPS coordinates for ${input.destination}
- Make the spend pattern appropriate for a ${input.budgetLevel} trip, not luxury if budget or not ultra-cheap if luxury.
- Make themes and stop choices feel meaningfully different across the full ${days}-day trip.
`.trim();
}

function normalizeJsonText(raw) {
  return raw.replace(/```json\n?|```\n?/g, '').trim();
}

function haversineKm(a, b) {
  const R = 6371;
  const toRad = (deg) => deg * Math.PI / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const s =
  Math.sin(dLat / 2) * Math.sin(dLat / 2) +
  Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

function jitterNear(center, seed) {
  // Deterministic small jitter (≈ 0.5–2.5km) so snapped stops don't overlap perfectly.
  const s = Math.abs(seed) % 997;
  const a = (s * 9301 + 49297) % 233280 / 233280;
  const b = (s * 233280 + 49297) % 9301 / 9301;
  const latJ = (a - 0.5) * 0.03;
  const lonJ = (b - 0.5) * 0.03;
  return { latitude: center.latitude + latJ, longitude: center.longitude + lonJ };
}

function sanitizeCoords(params)




{
  const { center } = params;
  let latitude = params.latitude;
  let longitude = params.longitude;

  const finite = Number.isFinite(latitude) && Number.isFinite(longitude);
  const plausible = finite && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  if (!plausible) {
    if (center) return jitterNear(center, params.seed);
    return { latitude: 0, longitude: 0 };
  }

  if (!center) return { latitude, longitude };

  const candidateA = { latitude, longitude };
  const candidateB = { latitude: longitude, longitude: latitude };
  const dA = haversineKm(candidateA, center);
  const dB = haversineKm(candidateB, center);

  // If swapped is clearly closer, fix it.
  if (dB + 5 < dA) {
    latitude = candidateB.latitude;
    longitude = candidateB.longitude;
  }

  const d = haversineKm({ latitude, longitude }, center);
  // If still wildly far from destination center, snap near the center.
  if (d > 250) {
    return jitterNear(center, params.seed);
  }

  return { latitude, longitude };
}

function mapAiToItinerary(params)




{
  const days = params.parsed.days ?? [];

  return days.map((day) => {
    const dayId = `day_${params.tripId}_${day.dayNumber}`;
    const stops = (day.stops ?? []).map((s) => ({
      id: `stop_${params.tripId}_${day.dayNumber}_${s.order}`,
      dayId,
      order: s.order,
      name: s.name,
      category: s.category,
      description: s.insiderTip ? `${s.description}\n\nTip: ${s.insiderTip}` : s.description,
      address: s.address,
      coordinates: sanitizeCoords({
        latitude: s.latitude,
        longitude: s.longitude,
        center: params.destinationCenter,
        seed: day.dayNumber * 1000 + s.order
      }),
      imageUrl: '',
      estimatedDuration: s.estimatedDurationMinutes,
      estimatedCost: s.estimatedCostLocal,
      timeSlot: s.timeSlot,
      transportFromPrevious: s.transportFromPrevious ?? undefined,
      isVisited: false,
      userNotes: ''
    }));

    return {
      id: dayId,
      tripId: params.tripId,
      dayNumber: day.dayNumber,
      date: day.date,
      theme: day.theme,
      stops
    };
  });
}

function flattenStops(itinerary) {
  const out = [];
  for (const day of itinerary ?? []) {
    for (const stop of day.stops ?? []) {
      out.push({ day, stop });
    }
  }
  return out;
}

function withWikipediaText(existingDescription, wiki) {
  const base = String(existingDescription ?? '').trim();
  const extract = String(wiki?.description ?? '').trim();
  if (!extract) return base;

  // Avoid duplicating if the extract (or part of it) is already present.
  const baseLower = base.toLowerCase();
  const extractLower = extract.toLowerCase();
  if (baseLower && (baseLower.includes(extractLower.slice(0, 80)) || extractLower.includes(baseLower.slice(0, 80)))) {
    return base;
  }

  // Keep stop cards readable: add a short "About" block.
  if (!base) return extract;
  return `${base}\n\nAbout: ${extract}`;
}

async function enrichItineraryWithWikipedia(params) {
  const { itinerary, destinationContext } = params;
  if (!Array.isArray(itinerary) || itinerary.length === 0) return itinerary;

  // Cap enrichment so we don't spam Wikipedia for long itineraries.
  const rows = flattenStops(itinerary);
  if (rows.length === 0) return itinerary;

  // Prefer enriching attractions/nature first (usually have better Wikipedia hits).
  const priority = (cat) => {
    switch (cat) {
      case 'attraction':
        return 0;
      case 'nature':
        return 1;
      case 'shopping':
        return 2;
      case 'restaurant':
        return 3;
      case 'cafe':
        return 4;
      default:
        return 5;
    }
  };

  const sorted = [...rows].sort((a, b) => priority(a.stop.category) - priority(b.stop.category));

  const MAX_STOPS = 26;
  const CONCURRENCY = 3;
  const targets = sorted.slice(0, MAX_STOPS);

  let cursor = 0;
  async function worker() {
    while (cursor < targets.length) {
      const idx = cursor++;
      const { stop } = targets[idx];
      const name = String(stop?.name ?? '').trim();
      if (!name) continue;

      try {
        const wiki = await getPlaceSummary(name, { context: destinationContext });
        if (!wiki) continue;

        // Mutate in place: itinerary is already a newly created structure by AI/OSM tiers.
        stop.description = withWikipediaText(stop.description, wiki);
        if (!stop.imageUrl && wiki.image) stop.imageUrl = wiki.image;
        // Store extra fields for future UI use (harmless if unused).
        stop.wikipedia = {
          title: wiki.title,
          url: wiki.url,
          image: wiki.image,
        };
      } catch {
        // Best-effort only.
      }
    }
  }

  await Promise.all(new Array(CONCURRENCY).fill(0).map(() => worker()));
  return itinerary;
}

async function generateOsmFallback(params) {
  const geo = await geocodeDestination(params.input.destination);

  // Overpass can return 5xx (e.g. 504) temporarily. Retry with a smaller radius,
  // and if it still fails, fall back to deterministic synthetic POIs so the app always generates.
  const radiusAttempts = [12000, 8000, 5000];
  let pois = [];
  let lastErr;

  for (const [idx, radiusMeters] of radiusAttempts.entries()) {
    try {
      const attemptLabel = idx === 0 ? 'OSM' : `OSM(retry-${idx + 1})`;
      console.log(`[Itinerary AI] ${attemptLabel} fetching POIs… (radius=${radiusMeters}m)`);
      pois = await fetchPoisAround({
        latitude: geo.latitude,
        longitude: geo.longitude,
        radiusMeters,
        limitPerBucket: 18
      });
      break;
    } catch (e) {
      lastErr = e;
      const backoffMs = 800 * (idx + 1);
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    }
  }

  if (!pois?.length) {
    console.log('[Itinerary AI] Overpass failed; using synthetic POIs.', lastErr);
    const categories = ['attraction', 'nature', 'cafe', 'restaurant', 'shopping'];
    const synthetic = [];
    const address = geo.displayName || params.input.destination;
    const baseLat = geo.latitude;
    const baseLon = geo.longitude;

    // Create enough POIs so the fallback itinerary can show multiple days worth of variety.
    const perCategory = 12;
    for (const cat of categories) {
      for (let i = 0; i < perCategory; i++) {
        const jitterLat = (i % 3 - 1) * 0.006;
        const jitterLon = (Math.floor(i / 3) % 3 - 1) * 0.006;
        synthetic.push({
          id: `synthetic_${cat}_${i}`,
          name: `${params.input.destination} ${cat.replace('_', ' ')} #${i + 1}`,
          category: cat,
          latitude: baseLat + jitterLat,
          longitude: baseLon + jitterLon,
          address
        });
      }
    }

    pois = synthetic;
  }

  return buildItineraryFromPois({
    tripId: params.tripId,
    destination: params.input.destination,
    startDate: params.input.startDate,
    endDate: params.input.endDate,
    pois
  });
}

function logItineraryProvider(provider, details) {
  console.log(`[Itinerary AI] Provider used: ${provider}${details ? ` | ${details}` : ''}`);
}

export async function generateItineraryV3(params)



{
  const prompt = buildPrompt(params.input);
  const destinationCenterPromise = geocodeDestination(params.input.destination).catch(() => null);
  const destinationContext = String(params.input?.destination ?? '').trim();

  // Tier 0: local Ollama (dev/self-hosted). Optional.
  if (OLLAMA_BASE_URL) {
    try {
      params.onProgress?.('Generating with local AI…');
      const raw = await generateWithOllama({
        prompt,
        systemPrompt: SYSTEM_PROMPT,
        baseUrl: OLLAMA_BASE_URL
      });
      const parsed = JSON.parse(normalizeJsonText(raw));
      const destinationCenter = await destinationCenterPromise;
      const mapped = mapAiToItinerary({ tripId: params.tripId, input: params.input, parsed, destinationCenter });
      if (mapped.length) {
        logItineraryProvider('ollama', `days=${mapped.length}`);
        params.onProgress?.('Enriching with Wikipedia…');
        return await enrichItineraryWithWikipedia({ itinerary: mapped, destinationContext });
      }
    } catch (error) {
      console.log('[Itinerary AI] Ollama failed, falling back.', error);
    }
  }

  // Tier 1: Groq
  if (GROQ_API_KEY) {
    try {
      params.onProgress?.('Generating with cloud AI…');
      const raw = await generateWithGroq({
        prompt,
        systemPrompt: SYSTEM_PROMPT,
        apiKey: GROQ_API_KEY
      });
      const parsed = JSON.parse(normalizeJsonText(raw));
      const destinationCenter = await destinationCenterPromise;
      const mapped = mapAiToItinerary({ tripId: params.tripId, input: params.input, parsed, destinationCenter });
      if (mapped.length) {
        logItineraryProvider('groq', `days=${mapped.length}`);
        params.onProgress?.('Enriching with Wikipedia…');
        return await enrichItineraryWithWikipedia({ itinerary: mapped, destinationContext });
      }
    } catch (error) {
      console.log('[Itinerary AI] Groq failed, falling back.', error);
    }
  }

  // Tier 2: OpenRouter
  if (OPENROUTER_API_KEY) {
    try {
      params.onProgress?.('Generating with fallback AI…');
      const raw = await generateWithOpenRouter({
        prompt,
        systemPrompt: SYSTEM_PROMPT,
        apiKey: OPENROUTER_API_KEY
      });
      const parsed = JSON.parse(normalizeJsonText(raw));
      const destinationCenter = await destinationCenterPromise;
      const mapped = mapAiToItinerary({ tripId: params.tripId, input: params.input, parsed, destinationCenter });
      if (mapped.length) {
        logItineraryProvider('openrouter', `days=${mapped.length}`);
        params.onProgress?.('Enriching with Wikipedia…');
        return await enrichItineraryWithWikipedia({ itinerary: mapped, destinationContext });
      }
    } catch (error) {
      console.log('[Itinerary AI] OpenRouter failed, falling back.', error);
    }
  }

  // Tier 3: OSM fallback (always)
  params.onProgress?.('Building a free itinerary (OSM)…');
  logItineraryProvider('osm');
  const osm = await generateOsmFallback({ tripId: params.tripId, input: params.input });
  params.onProgress?.('Enriching with Wikipedia…');
  return await enrichItineraryWithWikipedia({ itinerary: osm, destinationContext });
}