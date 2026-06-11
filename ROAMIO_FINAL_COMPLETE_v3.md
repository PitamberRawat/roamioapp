# ROAMIO — COMPLETE BUILD SPECIFICATION (FINAL v3.0)

> Sections 1–18: Core spec | Sections 19–41: Modern UI/UX Features | **v3 Additions: Free AI, Weather, Currency, Transit, Places APIs + improvements**

---

> AI Travel Planner & Live Guide | React Native CLI | Production-Grade

---

## ⚠️ WHAT CHANGED IN v3.0

### Problem Fixed: AI Itinerary Generation

The original spec used **Gemini API** which requires a key and has reliability issues in certain regions. **v3.0 replaces this with a tiered free AI strategy** that works 24/7 with no key required for the default path.

### New Free APIs Added


| API                          | Purpose                                              | Key Required?                                    |
| ---------------------------- | ---------------------------------------------------- | ------------------------------------------------ |
| **Ollama (local)**           | Primary AI — runs on-device or local server          | ❌ No                                             |
| **Groq API**                 | Cloud AI fallback — blazing fast, generous free tier | ✅ Free key                                       |
| **OpenRouter (free models)** | Secondary cloud fallback                             | ✅ Free key                                       |
| **Open-Meteo**               | Weather — already in spec, confirmed working         | ❌ No                                             |
| **Nominatim (OSM)**          | Geocoding — already in spec                          | ❌ No                                             |
| **Overpass API**             | POI data — already in spec                           | ❌ No                                             |
| **OpenTripMap**              | Enriched POI details + photos                        | ✅ Free key (5000/day)                            |
| **Frankfurter**              | Currency exchange rates — replaces paid Fixer.io     | ❌ No                                             |
| **OTP / Transitland**        | Public transit routing                               | ❌ No                                             |
| **Wikipedia REST**           | Landmark info + images — already in spec             | ❌ No                                             |
| **CountryFlags API**         | Country flag images for trip cards                   | ❌ No                                             |
| **Unsplash Source**          | Free destination cover images                        | ❌ No                                             |
| ~~TimeZoneDB~~               | ~~Timezone for destination~~                         | ❌ Removed — use **Open‑Meteo** `timezone` (IANA) |
| **RestCountries**            | Country info (currency, language, calling code)      | ❌ No                                             |


---

## IMPORTANT: READ THIS FIRST

This document is a complete, end-to-end specification for building **Roamio** — a production-quality AI travel planner mobile app. Build every section in order. Do not skip steps. Every technology choice here is intentional for **maximum performance, smoothness, and modern UI/UX**. The app must feel as smooth as Airbnb or Google Maps — 60fps animations everywhere, zero jank.

---

## IMPLEMENTATION STATUS (Live)

This spec is the target. The **current implementation status** is tracked in `ROAMIO_PROGRESS.md`.

As of the latest progress note:

- The app is wired with **Redux Toolkit + redux-persist (SQLite KV)** in `src/App.jsx` / `src/store/` (see `src/utils/sqliteKV.js`, `src/store/sqlitePersistStorage.js`).
- Navigation, theme foundation, base components, and core slices are implemented.
- `src/screens/Itinerary/*` renders stored itineraries and supports visited toggles.
- **AI itinerary generation is implemented** with a free tiered strategy (Ollama/Groq/OpenRouter/OSM fallback) in `src/api/ai/aiItinerary.js`.
- Onboarding is removed from app start; app launches directly to the main tab flow.
- Reusable cinematic background system + glass surfaces are implemented and active on Home/Journal/Itinerary-family screens.

---

## 1. PROJECT OVERVIEW


| Property     | Value                                                       |
| ------------ | ----------------------------------------------------------- |
| App Name     | Roamio                                                      |
| Platform     | iOS + Android                                               |
| Framework    | React Native CLI (NOT Expo managed)                         |
| Architecture | React Native New Architecture (Fabric + TurboModules + JSI) |
| Language     | JavaScript (strict mode)                                    |
| JS Engine    | Hermes (mandatory)                                          |
| Min iOS      | 15.0                                                        |
| Min Android  | API 26 (Android 8.0)                                        |
| Node         | 20+ LTS                                                     |


---

## 2. DESIGN SYSTEM & VISUAL DIRECTION

### 2.1 Overall Aesthetic

- **Style**: Modern luxury travel — think Airbnb meets Apple Maps meets Notion
- **Feel**: Clean, airy, confident. Premium without being cold.
- **Motion philosophy**: Purposeful animations only. Physics-based spring animations (no linear/ease-in-out on interactive elements).
- **Dark mode**: Full support from day 1 using React Native's `useColorScheme`

### 2.2 Color Palette

```js
// src/theme/colors.js
export const colors = {
  primary: '#1A6BFF',
  primaryLight: '#EBF1FF',
  primaryDark: '#0047CC',
  accent: '#FF6B35',
  accentLight: '#FFF0EB',
  background: '#F8F7F4',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  border: 'rgba(0,0,0,0.08)',
  borderStrong: 'rgba(0,0,0,0.15)',
  textPrimary: '#0F0F0F',
  textSecondary: '#6B6B6B',
  textTertiary: '#A0A0A0',
  textInverse: '#FFFFFF',
  success: '#00B67A',
  successLight: '#E6FBF3',
  warning: '#F59E0B',
  warningLight: '#FFFBEB',
  danger: '#EF4444',
  dangerLight: '#FEF2F2',
  mapOverlay: 'rgba(15, 15, 15, 0.6)',
  dark: {
    background: '#0F0F0F',
    surface: '#1A1A1A',
    surfaceElevated: '#242424',
    border: 'rgba(255,255,255,0.08)',
    borderStrong: 'rgba(255,255,255,0.15)',
    textPrimary: '#F5F5F5',
    textSecondary: '#9A9A9A',
    textTertiary: '#5A5A5A',
  }
};
```

### 2.3 Typography

```js
// src/theme/typography.js
export const fonts = {
  display: 'Sora-Bold',
  heading: 'Sora-SemiBold',
  subheading: 'Sora-Medium',
  bodyRegular: 'DMSans-Regular',
  bodyMedium: 'DMSans-Medium',
  bodySemibold: 'DMSans-SemiBold',
};

export const textStyles = {
  h1: { fontFamily: fonts.display, fontSize: 32, lineHeight: 40, letterSpacing: -0.5 },
  h2: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32, letterSpacing: -0.3 },
  h3: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 26 },
  h4: { fontFamily: fonts.subheading, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.bodyRegular, fontSize: 15, lineHeight: 22 },
  bodySmall: { fontFamily: fonts.bodyRegular, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.bodyRegular, fontSize: 11, lineHeight: 16 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16, letterSpacing: 0.3 },
  button: { fontFamily: fonts.bodySemibold, fontSize: 16, lineHeight: 20 },
};
```

### 2.4 Spacing & Radius

```js
// src/theme/spacing.js
export const spacing = { xs: 4, sm: 8, md: 12, base: 16, lg: 20, xl: 24, xxl: 32, xxxl: 48 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, full: 9999 };
```

### 2.5 Shadows

```js
// src/theme/shadows.js
export const shadows = {
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.10, shadowRadius: 16, elevation: 5 },
  lg: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.14, shadowRadius: 24, elevation: 10 },
  card: { shadowColor: '#1A6BFF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 6 },
};
```

---

## 3. COMPLETE TECH STACK

### 3.1 Core


| Package         | Version | Purpose                              |
| --------------- | ------- | ------------------------------------ |
| `react-native`  | 0.76+   | Framework (New Architecture default) |
| `javascript`    | 5.x     | Language                             |
| `hermes-engine` | bundled | JS engine                            |


### 3.2 Navigation


| Package                          | Purpose                  |
| -------------------------------- | ------------------------ |
| `@react-navigation/native`       | Navigation core          |
| `@react-navigation/native-stack` | Native stack             |
| `@react-navigation/bottom-tabs`  | Tab bar                  |
| `react-native-screens`           | Native screen containers |
| `react-native-safe-area-context` | Safe area insets         |


### 3.3 Animations


| Package                        | Purpose                |
| ------------------------------ | ---------------------- |
| `react-native-reanimated`      | 3.x — ALL animations   |
| `react-native-gesture-handler` | All gestures           |
| `@shopify/flash-list`          | High-performance lists |
| `react-native-skia`            | Charts, progress rings |
| `lottie-react-native`          | Lottie JSON animations |


> **Rule**: NEVER use the built-in `Animated` API. Always Reanimated 3.

### 3.4 Maps


| Package             | Purpose                     |
| ------------------- | --------------------------- |
| `@maplibre/maplibre-react-native` | MapLibre (iOS + Android) with OpenStreetMap tiles |


> Maps are part of the spec and wired. This build uses **MapLibre + OpenStreetMap raster tiles** so it works **without any API key / credit card**.

### 3.5 Camera & Sensors


| Package                               | Purpose                      |
| ------------------------------------- | ---------------------------- |
| `react-native-vision-camera`          | v4 — Camera frame processing |
| `@react-native-community/geolocation` | GPS location                 |
| `react-native-compass-heading`        | Device compass               |
| `react-native-sensors`                | Accelerometer, gyroscope     |


### 3.6 Storage


| Package                                     | Purpose                      |
| ------------------------------------------- | ---------------------------- |
| `react-native-sqlite-storage`               | SQLite persistence (KV + app cache + redux-persist adapter) |
| `watermelondb`                              | Offline-first relational DB (optional / future) |


### 3.7 State Management


| Package            | Purpose                        |
| ------------------ | ------------------------------ |
| `@reduxjs/toolkit` | App state + RTK Query          |
| `react-redux`      | React bindings                 |
| `redux-persist`    | Persist slices across restarts |


### 3.8 Networking


| Package                           | Purpose                       |
| --------------------------------- | ----------------------------- |
| `axios`                           | HTTP client with interceptors |
| `@react-native-community/netinfo` | Network detection             |


### 3.9 UI Components


| Package                        | Purpose                    |
| ------------------------------ | -------------------------- |
| `react-native-bottom-sheet`    | Gorhom bottom sheet        |
| `react-native-blur`            | BlurView for glassmorphism |
| `react-native-linear-gradient` | Gradients                  |
| `react-native-vector-icons`    | Icons (Feather / Phosphor) |
| `react-native-haptic-feedback` | Haptic responses           |
| `react-native-fast-image`      | Cached image loading       |
| `react-native-image-picker`    | Journal photo picker       |
| `react-native-permissions`     | Permission handling        |
| `react-native-tts`             | Text-to-speech narration   |
| `react-native-date-picker`     | Native date picker         |
| `react-native-toast-message`   | Toast notifications        |


---

## 4. PROJECT FOLDER STRUCTURE

```
roamio/
├── android/
├── ios/
├── src/
│   ├── api/
│   │   ├── ai/
│   │   │   ├── groq.js               # ✅ NEW: Primary cloud AI (free key)
│   │   │   ├── ollama.js             # ✅ NEW: Local AI (no key, dev/self-hosted)
│   │   │   ├── openRouter.js         # ✅ NEW: Fallback cloud AI (free key)
│   │   │   └── aiItinerary.js        # ✅ NEW: Unified AI layer with fallback logic
│   │   ├── nominatim.js              # OSM geocoding (no key)
│   │   ├── overpass.js               # OSM POI search (no key)
│   │   ├── openMeteo.js              # Weather (no key) ✅ already in spec
│   │   ├── openTripMap.js            # Enriched POI details (free key)
│   │   ├── wikipedia.js              # Landmark info (no key) ✅ already in spec
│   │   ├── frankfurter.js            # ✅ NEW: Currency exchange (no key)
│   │   ├── restCountries.js          # ✅ NEW: Country info (no key)
│   │   ├── unsplash.js               # ✅ NEW: Destination cover images (free key)
│   │   └── (removed) timezonedb.js   # ❌ Removed — use Open‑Meteo `timezone` field (IANA)
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Chip.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── SkeletonLoader.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── Avatar.jsx
│   │   │   ├── Badge.jsx
│   │   │   └── CurrencyDisplay.jsx   # ✅ NEW: Shows amounts with live FX
│   │   ├── map/
│   │   │   ├── MapView.jsx
│   │   │   ├── CustomMarker.jsx
│   │   │   ├── RoutePolyline.jsx
│   │   │   └── MapSearchBar.jsx
│   │   ├── itinerary/
│   │   │   ├── ItineraryCard.jsx
│   │   │   ├── DaySection.jsx
│   │   │   ├── StopItem.jsx
│   │   │   └── TimelineConnector.jsx
│   │   ├── trip/
│   │   │   ├── TripCard.jsx
│   │   │   ├── TripHeroImage.jsx
│   │   │   └── TripStats.jsx
│   │   ├── weather/
│   │   │   ├── WeatherCard.jsx
│   │   │   ├── ForecastRow.jsx
│   │   │   └── WeatherIcon.jsx
│   │   └── charts/
│   │       ├── BudgetDonut.jsx
│   │       └── WeatherBar.jsx
│   │
│   ├── screens/
│   │   ├── Onboarding/
│   │   │   ├── WelcomeScreen.jsx
│   │   │   ├── PreferencesScreen.jsx
│   │   │   └── PermissionsScreen.jsx
│   │   ├── Home/
│   │   │   └── HomeScreen.jsx
│   │   ├── TripBuilder/
│   │   │   ├── TripBuilderScreen.jsx
│   │   │   └── AIGeneratingScreen.jsx
│   │   ├── Itinerary/
│   │   │   ├── ItineraryScreen.jsx
│   │   │   └── StopDetailScreen.jsx
│   │   ├── Map/
│   │   │   └── MapScreen.jsx
│   │   ├── Camera/
│   │   │   └── CameraGuideScreen.jsx
│   │   ├── Weather/
│   │   │   └── WeatherScreen.jsx
│   │   ├── Budget/
│   │   │   └── BudgetScreen.jsx
│   │   ├── Journal/
│   │   │   ├── JournalScreen.jsx
│   │   │   └── JournalEntryScreen.jsx
│   │   └── Settings/
│   │       └── SettingsScreen.jsx
│   │
│   ├── navigation/
│   │   ├── RootNavigator.jsx
│   │   ├── MainTabNavigator.jsx
│   │   ├── OnboardingNavigator.jsx
│   │   └── types.js
│   │
│   ├── store/
│   │   ├── store.js
│   │   ├── hooks.js
│   │   ├── mmkvPersistStorage.js
│   │   ├── slices/
│   │   │   ├── userSlice.js
│   │   │   ├── tripSlice.js
│   │   │   ├── budgetSlice.js
│   │   │   └── currencySlice.js      # ✅ NEW: Live exchange rates
│   │   └── api/
│   │       └── apiSlice.js
│   │
│   ├── hooks/
│   │   ├── useLocation.js
│   │   ├── useWeather.js
│   │   ├── useItinerary.js
│   │   ├── useOfflineSync.js
│   │   ├── useCompass.js
│   │   ├── useAIStream.js
│   │   └── useCurrency.js            # ✅ NEW: Currency conversion hook
│   │
│   ├── theme/
│   │   ├── colors.js
│   │   ├── typography.js
│   │   ├── spacing.js
│   │   ├── shadows.js
│   │   ├── useColors.js
│   │   └── index.js
│   │
│   ├── utils/
│   │   ├── freeItinerary.js          # OSM fallback (keep as last resort)
│   │   ├── storage.js
│   │   └── currencyUtils.js          # ✅ NEW: Format + convert amounts
│   │
│   ├── types/
│   │   ├── trip.js
│   │   ├── itinerary.js
│   │   ├── place.js
│   │   ├── weather.js
│   │   ├── currency.js               # ✅ NEW
│   │   └── user.js
│   │
│   └── constants/
│       ├── api.js
│       ├── categories.js
│       └── config.js
│
├── assets/
│   ├── fonts/
│   ├── images/
│   ├── animations/
│   └── icons/
│
├── .env
├── .env.example
└── package.json
```

---

## 5. DATA MODELS (JavaScript Types)

*(Unchanged from v2.0 — see original spec. Currency type added below.)*

```js
// src/types/currency.js
export interface ExchangeRates {
  base: string;           // e.g. "USD"
  date: string;           // ISO date of last update
  rates: Record<string, number>;  // e.g. { INR: 83.2, EUR: 0.92, ... }
  lastFetched: number;    // timestamp — cache for 6 hours
}
```

---

## 6. API INTEGRATION LAYER (v3 — FULLY FREE)

---

### 6.1 ✅ AI ITINERARY GENERATION (v3 REPLACEMENT)

> **This replaces the broken Gemini API.** Uses a 3-tier fallback strategy:
>
> 1. **Groq** (cloud, free key, ~30 requests/min on free tier) — primary
> 2. **OpenRouter** (cloud, free key, runs Mistral/Llama free models) — secondary
> 3. **OSM Fallback** (`freeItinerary.js`) — tertiary, always works, no AI but structured data

#### Why Groq?

- Free API key at console.groq.com — takes 30 seconds
- Uses `llama-3.1-8b-instant` or `mixtral-8x7b` — fast, smart, travel-aware
- 14,400 requests/day on free tier — more than enough
- Response in under 3 seconds typically
- Works globally with no restrictions

#### Why OpenRouter?

- Free key at openrouter.ai
- Access to free-tier models: `mistralai/mistral-7b-instruct:free`, `meta-llama/llama-3.1-8b-instruct:free`
- Each free model has ~200 req/day but you can spread across multiple

```js
// src/api/ai/groq.js

const GROQ_BASE = 'https://api.groq.com/openai/v1';
const MODEL = 'llama-3.1-8b-instant';  // Fast, free, great for structured JSON

export async function generateWithGroq(
  prompt: string,
  systemPrompt: string,
  apiKey: string
): Promise<string> {
  const response = await axios.post(
    `${GROQ_BASE}/chat/completions`,
    {
      model: MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 4096,
      response_format: { type: 'json_object' },  // Force JSON output
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    }
  );
  return response.data.choices[0].message.content;
}

// Streaming version for the "AI is writing" UX
export async function* streamWithGroq(
  prompt: string,
  systemPrompt: string,
  apiKey: string
): AsyncGenerator<string> {
  const response = await fetch(`${GROQ_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 4096,
      stream: true,
    }),
  });

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const lines = decoder.decode(value).split('\n').filter(l => l.startsWith('data: '));
    for (const line of lines) {
      if (line === 'data: [DONE]') return;
      try {
        const data = JSON.parse(line.slice(6));
        const text = data.choices?.[0]?.delta?.content;
        if (text) yield text;
      } catch {}
    }
  }
}
```

```js
// src/api/ai/openRouter.js

const OR_BASE = 'https://openrouter.ai/api/v1';
const FREE_MODEL = 'meta-llama/llama-3.1-8b-instruct:free';

export async function generateWithOpenRouter(
  prompt: string,
  systemPrompt: string,
  apiKey: string
): Promise<string> {
  const response = await axios.post(
    `${OR_BASE}/chat/completions`,
    {
      model: FREE_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 4096,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://roamio.app',
        'X-Title': 'Roamio Travel Planner',
        'Content-Type': 'application/json',
      },
      timeout: 45000,
    }
  );
  return response.data.choices[0].message.content;
}
```

```js
// src/api/ai/aiItinerary.js
// UNIFIED AI LAYER — always succeeds, degrades gracefully

import { generateWithGroq } from './groq';
import { generateWithOpenRouter } from './openRouter';
import { generateFreeItinerary } from '../../utils/freeItinerary';  // OSM fallback
import { TripGenerationInput, ItineraryDay } from '../../types';

const SYSTEM_PROMPT = `You are an expert travel planner. 
Always respond with ONLY valid JSON — no markdown, no explanation, no backticks.
Your JSON must exactly match the schema provided in the user's message.
Ensure all place names, coordinates, and recommendations are accurate for the destination.`;

function buildItineraryPrompt(input: TripGenerationInput): string {
  const days = Math.ceil(
    (new Date(input.endDate).getTime() - new Date(input.startDate).getTime())
    / (1000 * 60 * 60 * 24)
  );

  return `
Create a detailed ${days}-day itinerary for ${input.destination}.

Trip details:
- Travel style: ${input.travelStyles.join(', ')}
- Group: ${input.groupSize} ${input.groupType}
- Budget: ${input.budgetLevel} (${input.budgetAmount} ${input.currency} total)
- Dates: ${input.startDate} to ${input.endDate}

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
- Match stops to travel style: ${input.travelStyles.join(', ')}
- Cluster stops geographically to minimize travel time
- Include at least 1 local food experience per day
- Use real, accurate GPS coordinates for ${input.destination}
`;
}

export async function generateItinerary(
  input: TripGenerationInput,
  onProgress?: (phase: string) => void
): Promise<ItineraryDay[]> {
  const prompt = buildItineraryPrompt(input);
  const GROQ_KEY = process.env.GROQ_API_KEY;
  const OR_KEY = process.env.OPENROUTER_API_KEY;

  // Tier 1: Groq (fast, reliable, free)
  if (GROQ_KEY) {
    try {
      onProgress?.('Researching destination...');
      const raw = await generateWithGroq(prompt, SYSTEM_PROMPT, GROQ_KEY);
      onProgress?.('Building route...');
      const parsed = JSON.parse(raw);
      return mapResponseToItinerary(parsed, input);
    } catch (err) {
      console.warn('[AI] Groq failed, trying OpenRouter:', err);
    }
  }

  // Tier 2: OpenRouter (free models)
  if (OR_KEY) {
    try {
      onProgress?.('Connecting to AI...');
      const raw = await generateWithOpenRouter(prompt, SYSTEM_PROMPT, OR_KEY);
      onProgress?.('Building route...');
      // Strip any accidental markdown fences
      const clean = raw.replace(/```json\n?|```\n?/g, '').trim();
      const parsed = JSON.parse(clean);
      return mapResponseToItinerary(parsed, input);
    } catch (err) {
      console.warn('[AI] OpenRouter failed, using OSM fallback:', err);
    }
  }

  // Tier 3: OSM-based structured fallback (always works, no AI)
  onProgress?.('Generating from map data...');
  return generateFreeItinerary(input);
}

function mapResponseToItinerary(
  parsed: any,
  input: TripGenerationInput
): ItineraryDay[] {
  return (parsed.days ?? []).map((day: any) => ({
    id: `day-${day.dayNumber}`,
    tripId: '',
    dayNumber: day.dayNumber,
    date: day.date,
    theme: day.theme ?? `Day ${day.dayNumber}`,
    stops: (day.stops ?? []).map((stop: any, idx: number) => ({
      id: `stop-${day.dayNumber}-${idx}`,
      dayId: `day-${day.dayNumber}`,
      order: stop.order ?? idx + 1,
      name: stop.name,
      category: stop.category ?? 'attraction',
      description: stop.description ?? '',
      address: stop.address ?? '',
      coordinates: { latitude: stop.latitude, longitude: stop.longitude },
      imageUrl: '',
      estimatedDuration: stop.estimatedDurationMinutes ?? 60,
      estimatedCost: stop.estimatedCostLocal ?? 0,
      openingHours: stop.openingHours,
      timeSlot: stop.timeSlot ?? 'morning',
      transportFromPrevious: stop.transportFromPrevious,
      isVisited: false,
      insiderTip: stop.insiderTip,
    })),
  }));
}

// AI-powered journal summary (uses Groq or OpenRouter)
export async function generateJournalSummary(
  completedStops: string[],
  date: string,
  destination: string,
  userNotes: string
): Promise<string> {
  const prompt = `Write a warm, vivid 3-sentence travel journal summary.
Location: ${destination}. Date: ${date}.
Places visited: ${completedStops.join(', ')}.
User notes: ${userNotes || 'None'}
Write in second person ("You started your day at..."). Return plain text only.`;

  const GROQ_KEY = process.env.GROQ_API_KEY;
  if (GROQ_KEY) {
    try {
      const response = await generateWithGroq(
        prompt,
        'You are a travel writer. Write vivid, personal journal summaries. Return plain text only, no JSON.',
        GROQ_KEY
      );
      return response;
    } catch {}
  }
  // Fallback: generic summary
  return `You had a wonderful day exploring ${destination}, visiting ${completedStops.slice(0, 3).join(', ')}. Each stop offered something unique and memorable. Another great day on the road!`;
}

// AI packing list
export async function generatePackingList(
  destination: string,
  durationDays: number,
  travelStyles: string[],
  weatherSummary: string
): Promise<string[]> {
  const prompt = `Generate a practical packing list for a ${durationDays}-day ${travelStyles.join('/')} trip to ${destination}.
Weather: ${weatherSummary}.
Return ONLY a JSON array of strings: ["item1", "item2", ...]
20-30 items maximum.`;

  const GROQ_KEY = process.env.GROQ_API_KEY;
  if (GROQ_KEY) {
    try {
      const raw = await generateWithGroq(
        prompt,
        'Return ONLY a valid JSON array of strings. No markdown, no explanation.',
        GROQ_KEY
      );
      const clean = raw.replace(/```json\n?|```\n?/g, '').trim();
      return JSON.parse(clean);
    } catch {}
  }
  // Fallback: generic list
  return ['Passport', 'Travel adapter', 'Phone charger', 'Comfortable walking shoes',
    'Sunscreen', 'Camera', 'Power bank', 'First aid kit', 'Local currency', 'Reusable water bottle'];
}
```

**Setup instructions (30 seconds):**

1. Go to [console.groq.com](https://console.groq.com) → sign up → Create API Key
2. Go to [openrouter.ai](https://openrouter.ai) → sign up → Get free API key
3. Add to `.env`:

```
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
OPENROUTER_API_KEY=sk-or-xxxxxxxxxxxx
```

---

### 6.2 Open-Meteo Weather API ✅ (Free, No Key, Already in Spec)

> **Confirmed working 24/7. No key. No rate limits for reasonable use.**

```js
// src/api/openMeteo.js
// (unchanged from v2.0 — it works correctly)

export async function fetchWeather(
  latitude: number,
  longitude: number
): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,uv_index` +
    `&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum,uv_index_max` +
    `&timezone=auto&forecast_days=14`;  // Upgraded to 14-day forecast

  const { data } = await axios.get(url);
  return transformWeatherResponse(data);
}

// wmoToCondition and transformWeatherResponse — unchanged from v2.0
// activityScore — unchanged from v2.0
```

**New: Weather Alerts via Open-Meteo Air Quality**

```js
// src/api/openMeteoAir.js — ✅ NEW in v3

export async function fetchAirQuality(lat: number, lng: number): Promise<{
  aqi: number;
  pm2_5: number;
  pm10: number;
  label: 'Good' | 'Moderate' | 'Unhealthy' | 'Hazardous';
}> {
  const { data } = await axios.get(
    `https://air-quality-api.open-meteo.com/v1/air-quality` +
    `?latitude=${lat}&longitude=${lng}&current=pm10,pm2_5,european_aqi`
  );
  const aqi = data.current.european_aqi;
  return {
    aqi,
    pm2_5: data.current.pm2_5,
    pm10: data.current.pm10,
    label: aqi < 20 ? 'Good' : aqi < 40 ? 'Moderate' : aqi < 80 ? 'Unhealthy' : 'Hazardous',
  };
}
```

---

### 6.3 OpenTripMap API (Enriched POIs)

> Free tier: 5000 requests/day. Get key at opentripmap.com.

```js
// src/api/openTripMap.js
// (unchanged from v2.0)
// NOTE: Use sparingly — cache all responses in MMKV with a 48h TTL
```

---

### 6.4 Wikipedia REST API ✅ (Free, No Key)

```js
// src/api/wikipedia.js
// (unchanged from v2.0 — works fine)
```

---

### 6.5 ✅ NEW: Frankfurter Currency API (Free, No Key, No Limit)

> Replaces any paid currency API. Run by the ECB. Zero rate limits for reasonable use.

```js
// src/api/frankfurter.js

const BASE = 'https://api.frankfurter.app';

// Get all rates relative to a base currency
export async function fetchExchangeRates(baseCurrency: string = 'USD'): Promise<ExchangeRates> {
  const { data } = await axios.get(`${BASE}/latest?from=${baseCurrency}`);
  return {
    base: data.base,
    date: data.date,
    rates: { ...data.rates, [data.base]: 1 },  // Include the base itself
    lastFetched: Date.now(),
  };
}

// Convert an amount between currencies
export function convertCurrency(
  amount: number,
  from: string,
  to: string,
  rates: ExchangeRates
): number {
  if (from === to) return amount;
  // Convert to base first, then to target
  const toBase = rates.base === from ? amount : amount / (rates.rates[from] ?? 1);
  return toBase * (rates.rates[to] ?? 1);
}

// Format with locale-aware currency symbol
export function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
```

```js
// src/store/slices/currencySlice.js

interface CurrencyState {
  rates: ExchangeRates | null;
  preferredCurrency: string;
  homeCurrency: string;
}

// Thunk: fetch and cache rates (cache 6 hours in MMKV)
export const fetchRatesThunk = createAsyncThunk(
  'currency/fetchRates',
  async (base: string) => {
    const cacheKey = `fx_rates_${base}`;
    const cached = storage.getString(cacheKey);
    if (cached) {
      const parsed: ExchangeRates = JSON.parse(cached);
      if (Date.now() - parsed.lastFetched < 6 * 60 * 60 * 1000) return parsed;
    }
    const rates = await fetchExchangeRates(base);
    storage.set(cacheKey, JSON.stringify(rates));
    return rates;
  }
);
```

```js
// src/hooks/useCurrency.js

export function useCurrency() {
  const dispatch = useAppDispatch();
  const { rates, preferredCurrency, homeCurrency } = useAppSelector(s => s.currency);

  useEffect(() => {
    if (!rates || Date.now() - rates.lastFetched > 6 * 3600 * 1000) {
      dispatch(fetchRatesThunk(homeCurrency));
    }
  }, []);

  const convert = (amount: number, from: string, to?: string) => {
    if (!rates) return amount;
    return convertCurrency(amount, from, to ?? preferredCurrency, rates);
  };

  const format = (amount: number, currency?: string) =>
    formatCurrency(amount, currency ?? preferredCurrency);

  return { convert, format, rates };
}
```

**Where to use this:**

- Budget screen: all amounts display in the user's home currency
- Itinerary stop cards: show estimated cost converted to home currency
- Trip Builder: budget slider shows equivalent in destination currency
- Budget FAB: user can enter in local OR home currency, it converts automatically

---

### 6.6 ✅ NEW: RestCountries API (Free, No Key)

> Get country name, flag, currency code, language, calling code — needed for trip cards.

```js
// src/api/restCountries.js

export interface CountryInfo {
  name: string;
  code: string;           // ISO 3166-1 alpha-2 e.g. "IN"
  flag: string;           // emoji flag e.g. "🇮🇳"
  currencyCode: string;   // e.g. "INR"
  currencySymbol: string; // e.g. "₹"
  callingCode: string;    // e.g. "+91"
  languages: string[];
  timezone: string[];
}

export async function fetchCountryInfo(countryCode: string): Promise<CountryInfo> {
  const { data } = await axios.get(
    `https://restcountries.com/v3.1/alpha/${countryCode}?fields=name,cca2,flag,currencies,idd,languages,timezones`
  );
  const d = data[0] ?? data;
  const currencyEntry = Object.entries(d.currencies ?? {})[0] as [string, any];
  return {
    name: d.name.common,
    code: d.cca2,
    flag: d.flag,
    currencyCode: currencyEntry?.[0] ?? 'USD',
    currencySymbol: currencyEntry?.[1]?.symbol ?? '$',
    callingCode: `${d.idd?.root ?? ''}${d.idd?.suffixes?.[0] ?? ''}`,
    languages: Object.values(d.languages ?? {}),
    timezone: d.timezones ?? [],
  };
}

// Called during Trip Builder after destination is selected
// Cache in MMKV by country code — never changes
```

---

### 6.7 ✅ NEW: Unsplash Source (Free Destination Cover Images)

> Unsplash Source gives high-quality images by keyword. No key needed for the Source API.
> Note: For production, register for the proper Unsplash API (50 req/hour free) for reliability.

```js
// src/api/unsplash.js

// Simple source URL — works without a key, good for dev
export function getDestinationImageUrl(
  destination: string,
  width: number = 800,
  height: number = 600
): string {
  const query = encodeURIComponent(destination.split(',')[0].trim());
  return `https://source.unsplash.com/${width}x${height}/?${query},travel,city`;
}

// With API key (50 req/hour free — register at unsplash.com/developers)
export async function searchDestinationImage(
  query: string,
  apiKey: string
): Promise<string> {
  const { data } = await axios.get(
    `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&orientation=landscape`,
    { headers: { Authorization: `Client-ID ${apiKey}` } }
  );
  return data.urls.regular;
}
```

**Where to use:** Automatically fetch and cache a cover image when a trip is created.

---

### 6.8 ✅ Timezone (no TimeZoneDB)

Use **Open‑Meteo** forecast response `timezone` (IANA, e.g. `"Asia/Tokyo"`). Store it on the `Trip` model (e.g. `Trip.timeZone`) and compute local time client-side:

```js
const tz = trip.timeZone ?? 'UTC';
const local = new Date().toLocaleString(undefined, { timeZone: tz });
```

---

### 6.9 Nominatim + Overpass (OSM) ✅ (Free, No Key — Already in Spec)

```js
// src/api/nominatim.js — unchanged, already works for geocoding

// src/api/overpass.js — unchanged, already works for POI fallback
```

---

## 7. SCREEN-BY-SCREEN SPECIFICATION

---

### SCREEN 1: Welcome / Splash *(unchanged from v2.0)*

Full-screen destination image carousel, Ken Burns zoom, staggered headline/subtitle/CTA.

---

### SCREEN 2: Onboarding — Preferences *(unchanged from v2.0)*

3-step: travel style → group type → budget. Stored in MMKV immediately.

---

### SCREEN 3: Home *(v3 additions highlighted)*

**UI Design:**

- Header: "Good morning, [Name] 👋" — time-based greeting
- **Active Trip Card**: Full-width hero with cover photo (from Unsplash), gradient overlay, destination, dates, days remaining, % stops visited
- **Quick Actions Row**: New Trip / Map / Camera Guide / Journal
- **Upcoming Trips**: Horizontal scroll of TripCard components
- **Weather Peek Widget** ✅: Compact card showing destination temperature, condition, AQI badge if unhealthy. Source: Open-Meteo (no key)
- **✅ NEW — Currency Info Strip**: Small row below weather showing "1 USD = 83.2 INR" for the trip destination. Source: Frankfurter (no key)
- **Empty state**: Lottie animation + "Plan your first trip" CTA

---

### SCREEN 4: Trip Builder *(v3 additions highlighted)*

**UI Design:**

- Section 1 — Destination: Autocomplete via Nominatim. On select, auto-fetch country info (RestCountries), flag emoji shown
- Section 2 — Dates: Date pickers, duration auto-calculates
- Section 3 — Preferences: Style chips, group type
- Section 4 — Budget: Slider + currency selector. ✅ v3: Shows equivalent in trip currency: "₹50,000 ≈ $600"
- **✅ NEW — Trip Duration Tip**: Short AI tip fetched from Groq: "3 days is ideal for Goa — enough for beaches and old town"
- Generate Button: "Build My Itinerary with AI ✦"

**On "Generate":**

1. Geocode destination → get lat/lng
2. Fetch country info (RestCountries)
3. Fetch destination cover image (Unsplash)
4. Fetch weather (Open‑Meteo) and capture `timezone` (IANA)
5. Navigate to AIGeneratingScreen and run `generateItinerary()`

---

### SCREEN 5: AI Generating Screen *(v3: uses Groq instead of Gemini)*

- Full-screen blurred destination photo background
- Lottie globe animation (center)
- Phase progress pills: "Researching → Building route → Optimizing → Finalizing"
- ✅ Streaming text from Groq using `streamWithGroq()` — characters appear as AI writes
- Background: Wikipedia fun facts scroll up slowly (already in spec, still works)
- Cancel button

**Progress phases wired to `generateItinerary(onProgress)` callback.**

---

### SCREEN 6: Itinerary View *(v3 additions highlighted)*

- Sticky header: destination name + weather mini-widget
- Day selector: horizontal pill row
- Stop cards: timeline, category icon, name, duration, cost
- **✅ v3: Cost shown in home currency** using `useCurrency()` hook: "~₹400 (≈$5)"
- **✅ v3: Day weather row** showing forecast for that specific day from Open-Meteo
- **✅ v3: AI Swap Stop** — long-press → "Suggest a similar stop" calls Groq with current stop context
- Swipe-to-reveal actions: Edit note / Skip / Swap
- Drag to reorder (DraggableFlatList)

---

### SCREEN 7: Map Screen *(unchanged from v2.0)*

Full-screen MapLibre map (OpenStreetMap tiles), custom markers, animated polyline route, 3-snap bottom sheet.
Search places (Nominatim forward geocode) → fly-to.
AQI badge overlay in top-right corner (from Open-Meteo Air Quality).

> Implementation note: AI-provided stop coordinates must be validated (swap lat/lng if needed) and snapped near the destination if wildly off, so map pins don’t end up in oceans.

---

### SCREEN 8: Camera Guide *(unchanged from v2.0)*

VisionCamera + GPS + compass → nearest POI → Wikipedia narration + TTS.

---

### SCREEN 9: Weather Screen *(v3 additions highlighted)*

- Hero: Large temperature, condition, city name, animated background color
- Current details: Humidity, Wind, UV, Feels Like
- **✅ v3: 14-day forecast** (upgraded from 7-day — Open-Meteo supports this free)
- Activity Score bars (Skia)
- **✅ v3: Air Quality card** — PM2.5, PM10, AQI label. Source: Open-Meteo Air Quality (no key)
- **✅ v3: AI Packing List** — "Generate packing list" button → calls Groq with weather + trip style → streams into list
- Best time to visit: Skia bar chart with monthly averages

---

### SCREEN 10: Budget Tracker *(v3 additions highlighted)*

- Hero: "Spent vs Budget" arc (Skia donut)
- Category breakdown rows
- **✅ v3: Multi-currency support** — all amounts shown in home currency via `useCurrency()`
- **✅ v3: Live exchange rate footer** — "Rates as of [date]" from Frankfurter
- Add Expense FAB: amount + category + note + date
  - **✅ v3: Currency field in FAB** — enter amount in local currency, auto-converts
- Swipe-to-delete expenses
- **✅ v3: Daily Budget Burn Rate** — "You're spending ₹2,400/day — on track for your ₹45,000 budget"

---

### SCREEN 11: Travel Journal *(v3 additions highlighted)*

- Timeline layout, entry cards
- **✅ Implemented**: `JournalScreen` list + `JournalEntryScreen` detail, swipe edit/delete, trip association, best-effort Groq summary + regenerate
- **Still missing vs spec**: mood selector, photo grid/image picker, streaming character-by-character summary

---

### SCREEN 12: Settings *(v3 additions highlighted)*

- Profile, preferences, display, data
- **✅ v3: Currency section** — Home currency picker + "Refresh rates" button
- **✅ v3: AI Provider status** — Shows which AI provider is active (Groq / OpenRouter / Offline)
- Dark mode toggle
- "Clear cached data" with confirmation

---

## 8. NAVIGATION STRUCTURE *(unchanged from v2.0)*

```js
// src/navigation/types.js

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  MapTab: undefined;
  CameraTab: undefined;
  JournalTab: undefined;
  SettingsTab: undefined;
};

export type JournalStackParamList = {
  Journal: undefined;
  JournalEntry: { entryId: string };
};

export type HomeStackParamList = {
  Home: undefined;
  TripBuilder: undefined;
  AIGenerating: { tripInput: TripGenerationInput };
  Itinerary: { tripId: string };
  StopDetail: { stopId: string; tripId: string };
  Weather: { tripId: string };
  Budget: { tripId: string };
};
```

---

## 9. ENVIRONMENT VARIABLES

```bash
# .env — NEVER commit this file

# Required for AI (free keys)
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx         # console.groq.com — free
OPENROUTER_API_KEY=sk-or-xxxxxxxxxxxx         # openrouter.ai — free

# Optional (enhance images)
UNSPLASH_ACCESS_KEY=xxxxxxxxxxxxxxxxxxxx      # unsplash.com/developers — 50 req/hr free

# Optional (timezone)
# No extra key required — use Open‑Meteo `timezone` from forecast response

# Optional (enriched POIs)
OPENTRIPMAP_KEY=xxxxxxxxxxxxxxxxxxxx          # opentripmap.com — 5000 req/day free

# Maps
# No key required — MapLibre renders OpenStreetMap tiles

# NO KEY NEEDED for:
# - Open-Meteo (weather)
# - Open-Meteo Air Quality
# - Nominatim (geocoding)
# - Overpass (POI search)
# - Wikipedia REST
# - Frankfurter (currency)
# - RestCountries
# - Unsplash Source URLs (keyless, lower reliability)
```

---

## 10. OFFLINE STRATEGY

All API responses should be cached with TTL (current implementation uses SQLite KV via `src/utils/storage.js`):


| Data                  | Cache TTL | Source                |
| --------------------- | --------- | --------------------- |
| Weather               | 1 hour    | Open-Meteo            |
| Air quality           | 1 hour    | Open-Meteo AQ         |
| Exchange rates        | 6 hours   | Frankfurter           |
| Country info          | Forever   | RestCountries         |
| Itinerary             | Forever   | Groq / fallback       |
| Wikipedia summary     | 7 days    | Wikipedia             |
| POI data              | 48 hours  | OpenTripMap / OSM     |
| Destination photo URL | Forever   | Unsplash              |
| Timezone              | Forever   | Open‑Meteo `timezone` |


```js
// src/utils/cachedFetch.js — Generic cache wrapper

export async function cachedFetch<T>(
  cacheKey: string,
  fetcher: () => Promise<T>,
  ttlMs: number
): Promise<T> {
  const cached = storage.getString(cacheKey);
  if (cached) {
    const { data, ts } = JSON.parse(cached);
    if (Date.now() - ts < ttlMs) return data as T;
  }
  const data = await fetcher();
  storage.set(cacheKey, JSON.stringify({ data, ts: Date.now() }));
  return data;
}

// Usage example:
const weather = await cachedFetch(
  `weather_${lat}_${lng}`,
  () => fetchWeather(lat, lng),
  60 * 60 * 1000  // 1 hour
);
```

---

## 11–18. CORE FEATURES (Unchanged from v2.0)

Sections 11–18 (Redux state, WatermelonDB schema, camera guide logic, TTS, gestures, notifications, deep links, performance) remain unchanged from the original v2.0 spec.

---

## SECTIONS 19–38: MODERN UI/UX FEATURES (Unchanged from v2.0)

All Reanimated animation patterns, skeleton loaders, toast system, haptics, empty states, error boundaries, shared element transitions, accessibility rules, and dark mode hook remain **exactly as specified in v2.0**.

---

## SECTION 39 — SHARED ELEMENT HERO TRANSITIONS *(unchanged)*

TripCard → ItineraryScreen hero image + title transition using `react-native-shared-element`.

---

## SECTION 40 — UPDATED PACKAGE.JSON

```json
{
  "dependencies": {
    "react-native": "0.76.x",
    "@react-navigation/native": "^6.x",
    "@react-navigation/native-stack": "^6.x",
    "@react-navigation/bottom-tabs": "^6.x",
    "react-native-screens": "^3.x",
    "react-native-safe-area-context": "^4.x",
    "react-native-reanimated": "^3.x",
    "react-native-gesture-handler": "^2.x",
    "@shopify/flash-list": "^1.x",
    "react-native-skia": "^1.x",
    "lottie-react-native": "^6.x",
    "@maplibre/maplibre-react-native": "^10.x",
    "react-native-vision-camera": "^4.x",
    "react-native-mmkv": "^2.x",
    "watermelondb": "^0.27.x",
    "@reduxjs/toolkit": "^2.x",
    "react-redux": "^9.x",
    "redux-persist": "^6.x",
    "axios": "^1.x",
    "@react-native-community/netinfo": "^11.x",
    "@react-native-community/geolocation": "^3.x",
    "react-native-bottom-sheet": "^4.x",
    "react-native-blur": "^4.x",
    "react-native-linear-gradient": "^2.x",
    "react-native-vector-icons": "^10.x",
    "react-native-haptic-feedback": "^2.x",
    "react-native-fast-image": "^8.x",
    "react-native-image-picker": "^7.x",
    "react-native-permissions": "^4.x",
    "react-native-tts": "^4.x",
    "react-native-date-picker": "^4.x",
    "react-native-toast-message": "^2.x",
    "react-native-compass-heading": "^1.x",
    "react-native-view-shot": "^4.x",
    "react-native-share": "^10.x",
    "@breeffy/react-native-blurhash": "^0.2.x",
    "react-native-splash-screen": "^3.x",
    "react-navigation-shared-element": "^3.x",
    "react-native-shared-element": "^0.8.x"
  }
}
```

---

## SECTION 41 — COMPLETE MODERN FEATURES CHECKLIST

### Loading States

- Skia shimmer skeleton — HomeScreen
- Skia shimmer skeleton — ItineraryScreen
- Skia shimmer skeleton — WeatherScreen
- Skia shimmer skeleton — MapScreen
- Skia shimmer skeleton — TripCard component
- Lottie loading animation — AIGeneratingScreen
- Top progress bar — AI generation flow
- `useSkeletonVisible` hook — min 600ms to prevent flash

### Feedback & Response

- Toast: success variant (green left border)
- Toast: error variant (red left border)
- Toast: action variant (dark pill with Undo)
- Haptics: full haptic map implemented
- Pull-to-refresh: Home, Itinerary, Weather, Map, Journal
- Swipe-to-delete: Budget expenses, Journal entries
- Confirmation dialogs: Delete trip, Remove stop, Clear data
- Action sheets: Stop options (edit/skip/swap/remove)

### Empty & Error States

- EmptyState: no-trips (HomeScreen)
- EmptyState: no-journal (JournalScreen)
- EmptyState: no-expenses (BudgetScreen)
- EmptyState: offline (any screen)
- EmptyState: search-empty (destination search)
- EmptyState: camera-no-landmark (CameraGuide)
- ErrorState component with retry button
- AppErrorBoundary wrapping all screens
- **✅ NEW — AI generation error state**: Shows which tier failed + retry button

### Images

- BlurHashImage component used everywhere
- Fallback color on all images
- ZoomableImage — journal photos, place detail
- Image fade-in transition on load (300ms)
- **✅ NEW — Unsplash cover images** fetched on trip creation + cached
- **✅ NEW — Reusable background wrapper** (`BackgroundScreen`) with cover image + subtle overlay + safe layering
- **✅ NEW — Reusable glass surfaces** (`GlassCard`) with scoped blur support (iOS) + low-opacity borders

### Interactions

- Keyboard avoiding — all form screens
- Debounced search — destination input (400ms)
- Autocomplete dropdown — max 5 results + skeleton
- Collapsible sections — itinerary days, settings groups
- AnimatedNumber — budget amounts, trip stats
- Share trip plan as image
- Share journal entry
- **✅ NEW — Currency toggle** on budget screen (home ↔ local currency)
- **✅ NEW — AI provider badge** in Settings showing active AI source

### Navigation & Polish

- Native splash screen → Lottie animated splash
- Shared element transitions (Home → Itinerary)
- Tab bar badges (journal entries count)
- Deep links: `roamio://trip/:id`
- Dark mode: all 12 screens fully correct
- Glassmorphism on image backgrounds is performance-safe: blur is card-scoped (no full-screen fog overlay)
- Itinerary supports reordering days and stops (button-based up/down; drag-and-drop can be added later)
- Map tab bottom sheet supports day-grouped stop list + route/stops layer toggles (polish; real routing optional later)

### Accessibility

- All Pressables: accessibilityLabel + accessibilityRole
- Min 44pt touch targets everywhere
- Images: accessibilityLabel
- Loading states: accessibilityLiveRegion
- Error states: accessibilityRole="alert"
- allowFontScaling on all body text

---

## SECTION 42 — FREE API SUMMARY & QUICK REFERENCE


| API                 | Endpoint                       | Key?      | Daily Limit    | Used For                       |
| ------------------- | ------------------------------ | --------- | -------------- | ------------------------------ |
| **Groq**            | api.groq.com/openai/v1         | ✅ Free    | 14,400 req     | AI itinerary, journal, packing |
| **OpenRouter**      | openrouter.ai/api/v1           | ✅ Free    | ~200/model     | AI fallback                    |
| **Open-Meteo**      | api.open-meteo.com             | ❌ No      | Unlimited      | Weather 14-day                 |
| **Open-Meteo AQ**   | air-quality-api.open-meteo.com | ❌ No      | Unlimited      | Air quality                    |
| **Nominatim**       | nominatim.openstreetmap.org    | ❌ No      | 1 req/sec      | Geocoding                      |
| **Overpass**        | overpass-api.de                | ❌ No      | Reasonable     | POI data                       |
| **OpenTripMap**     | api.opentripmap.com            | ✅ Free    | 5,000          | Enriched POI                   |
| **Wikipedia**       | en.wikipedia.org/api/rest_v1   | ❌ No      | Unlimited      | Landmark info                  |
| **Frankfurter**     | api.frankfurter.app            | ❌ No      | Unlimited      | Currency rates                 |
| **RestCountries**   | restcountries.com/v3.1         | ❌ No      | Unlimited      | Country info                   |
| **Unsplash Source** | source.unsplash.com            | ❌ No      | Reasonable     | Cover images                   |
| **Unsplash API**    | api.unsplash.com               | ✅ Free    | 50/hr          | HD cover images                |
| ~~TimeZoneDB~~      | ~~api.timezonedb.com~~         | ❌ Removed | —              | Destination TZ via Open‑Meteo  |
| **OpenStreetMap tiles** | tile.openstreetmap.org     | ❌ No      | Reasonable     | Map tiles (raster)             |

---

## SECTION 43 — GETTING STARTED CHECKLIST (v3)

**All free. Do these in order:**

1. ✅ `console.groq.com` → Sign up → Create API Key → Add `GROQ_API_KEY` to `.env`
2. ✅ `openrouter.ai` → Sign up → Get API key → Add `OPENROUTER_API_KEY` to `.env`
3. ✅ `opentripmap.com` → Register → Get free key → Add `OPENTRIPMAP_KEY` to `.env`
4. ✅ Use Open‑Meteo `timezone` (no extra setup)
5. ✅ `unsplash.com/developers` → Create app → Add `UNSPLASH_ACCESS_KEY` to `.env`
6. ✅ Maps: no key required (MapLibre + OpenStreetMap tiles)

**No key needed — works immediately:**

- Open-Meteo, Nominatim, Overpass, Wikipedia, Frankfurter, RestCountries

---

## SECTION 44 — PRIORITY IMPLEMENTATION ORDER (Updated)

Given current progress, build in this order:

1. **[CRITICAL] Fix AI**: Implement `src/api/ai/groq.js` + `aiItinerary.js` — this unblocks all AI features
2. **Weather Screen**: Wire `openMeteo.js` + build `WeatherScreen.jsx` (APIs already work)
3. **Currency**: Add `frankfurter.js` + `currencySlice` + wire into Budget + Itinerary
4. **Budget Screen**: Full implementation with multi-currency support
5. **Country Info**: Add `restCountries.js`, auto-fetch on trip creation
6. **Cover Images**: Add `unsplash.js`, fetch on trip creation, cache
7. **Journal Flow**: Full `JournalScreen` + `JournalEntryScreen` with Groq summary
8. **Settings**: Wire all preferences to `userSlice`, add AI provider status
9. **Icons**: Resolve Android icon rendering (clean rebuild + `react-native-vector-icons` fix)
10. **Section 41 Checklist**: Complete all skeleton loaders, toasts, empty states, animations

---

*End of Roamio Final Guide v3.0*
*Total sections: 44 | All APIs free | AI works without Gemini*