import axios from 'axios';



import { GEMINI_API_KEY } from '@env';

const GEMINI_BASE_URLS = [
'https://generativelanguage.googleapis.com/v1beta',
'https://generativelanguage.googleapis.com/v1'];


// Model availability can differ by API/version and account.
// We try a small ordered set and use the first that works.
const MODEL_CANDIDATES = [
'gemini-1.5-flash',
'gemini-1.5-flash-latest',
'gemini-2.0-flash',
'gemini-2.0-flash-lite',
'gemini-1.5-pro'];














export async function generateItinerary(input) {
  if (!GEMINI_API_KEY) {
    throw new Error('Missing GEMINI_API_KEY');
  }

  const prompt = buildItineraryPrompt(input);

  const errors = [];

  for (const baseUrl of GEMINI_BASE_URLS) {
    for (const model of MODEL_CANDIDATES) {
      try {
        const payload = await geminiGenerateContent({
          baseUrl,
          model,
          apiKey: GEMINI_API_KEY,
          body: {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              topP: 0.9,
              maxOutputTokens: 8192,
              responseMimeType: 'application/json'
            }
          }
        });

        const jsonText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!jsonText) throw new Error('Gemini returned empty response');

        const parsed = JSON.parse(jsonText);
        return parsed.days ?? [];
      } catch (e) {
        const msg = typeof e?.message === 'string' ? e.message : String(e);
        errors.push(`${baseUrl} • ${model} → ${msg}`);
        // If it's not a 404/400-style error, bail early (e.g., no network).
        if (!msg.includes('HTTP 404') && !msg.includes('HTTP 400')) {
          continue;
        }
      }
    }
  }

  throw new Error(`Gemini failed for all model candidates:\n${errors.slice(0, 10).join('\n')}`);
}

async function geminiGenerateContent(params)




{
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  let res;
  try {
    res = await fetch(`${params.baseUrl}/models/${params.model}:generateContent?key=${params.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params.body),
      signal: controller.signal
    });
  } catch (err) {
    const msg = err?.name === 'AbortError' ? 'Gemini request timed out' : err?.message ?? 'Gemini request failed';
    throw new Error(msg);
  } finally {
    clearTimeout(timeout);
  }

  const raw = await res.text();
  if (!res.ok) {
    throw new Error(`Gemini HTTP ${res.status} • ${raw.slice(0, 900)}`);
  }

  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`Gemini returned non-JSON • ${raw.slice(0, 900)}`);
  }
}

export async function* generateItineraryStream(input) {
  if (!GEMINI_API_KEY) {
    throw new Error('Missing GEMINI_API_KEY');
  }

  const prompt = buildItineraryPrompt(input);

  const response = await fetch(
    `${GEMINI_BASE_URLS[0]}/models/${MODEL_CANDIDATES[0]}:streamGenerateContent?alt=sse&key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.8, maxOutputTokens: 4096 }
      })
    }
  );

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value);
    const lines = chunk.split('\n').filter((l) => l.startsWith('data: '));
    for (const line of lines) {
      try {
        const data = JSON.parse(line.slice(6));
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) yield text;
      } catch {}
    }
  }
}

function buildItineraryPrompt(input) {
  const days = Math.ceil(
    (new Date(input.endDate).getTime() - new Date(input.startDate).getTime()) / (1000 * 60 * 60 * 24)
  );

  return `
You are an expert travel planner. Create a detailed ${days}-day itinerary for ${input.destination}.

Trip details:
- Travel style: ${input.travelStyles.join(', ')}
- Group: ${input.groupSize} ${input.groupType}
- Budget: ${input.budgetLevel} (${input.budgetAmount} ${input.currency} total)
- Dates: ${input.startDate} to ${input.endDate}

Return ONLY valid JSON matching this exact structure (no markdown, no explanation):
{
  "days": [
    {
      "dayNumber": 1,
      "date": "YYYY-MM-DD",
      "theme": "string (short evocative theme)",
      "stops": [
        {
          "order": 1,
          "name": "string",
          "category": "attraction|restaurant|cafe|nature|hidden_gem|shopping",
          "description": "string (2-3 engaging sentences)",
          "address": "string",
          "latitude": number,
          "longitude": number,
          "estimatedDurationMinutes": number,
          "estimatedCostLocal": number,
          "timeSlot": "morning|afternoon|evening",
          "transportFromPrevious": {
            "mode": "walk|taxi|metro|bus",
            "durationMinutes": number,
            "distanceKm": number
          },
          "insiderTip": "string (one practical tip)"
        }
      ]
    }
  ]
}

Guidelines:
- 4-6 stops per day, realistic timing
- Mix famous spots with hidden gems
- Match stops to travel style preferences
- Cluster geographically to minimize travel
- Include at least 1 local food experience per day
`;
}

export async function generatePackingList(
destination,
weather,
travelStyles,
durationDays)
{
  if (!GEMINI_API_KEY) {
    throw new Error('Missing GEMINI_API_KEY');
  }

  const prompt = `
Generate a practical packing list for a ${durationDays}-day trip to ${destination}.
Weather: ${JSON.stringify(weather.current)}
Travel style: ${travelStyles.join(', ')}
Return JSON array of strings only: ["item1", "item2", ...]
`;
  const response = await axios.post(
    `${GEMINI_BASE_URLS[0]}/models/${MODEL_CANDIDATES[0]}:generateContent?key=${GEMINI_API_KEY}`,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' }
    }
  );
  return JSON.parse(response.data.candidates[0].content.parts[0].text);
}

export async function generateDailySummary(
completedStops,
date,
destination)
{
  if (!GEMINI_API_KEY) {
    throw new Error('Missing GEMINI_API_KEY');
  }

  const prompt = `
Write a warm, 3-sentence travel journal summary for today in ${destination}.
Visited: ${completedStops.map((s) => s.name).join(', ')}.
Date: ${date}
Write in second person ("You started your day at..."). Make it vivid and personal.
Return plain text only.
`;
  const response = await axios.post(
    `${GEMINI_BASE_URLS[0]}/models/${MODEL_CANDIDATES[0]}:generateContent?key=${GEMINI_API_KEY}`,
    {
      contents: [{ parts: [{ text: prompt }] }]
    }
  );
  return response.data.candidates[0].content.parts[0].text;
}