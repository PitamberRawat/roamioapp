# ROAMIO — COMPLETE BUILD SPECIFICATION (FINAL v2.0)
> Sections 1–18: Core spec | Sections 19–41: Modern UI/UX Features (Skeleton, Toasts, Empty States, Haptics, Accessibility, Dark Mode, Shared Transitions + 13 more)

---

> AI Travel Planner & Live Guide | React Native CLI | Production-Grade

---

## IMPORTANT: READ THIS FIRST

This document is a complete, end-to-end specification for building **Roamio** — a production-quality AI travel planner mobile app. Build every section in order. Do not skip steps. Every technology choice here is intentional for **maximum performance, smoothness, and modern UI/UX**. The app must feel as smooth as Airbnb or Google Maps — 60fps animations everywhere, zero jank.

---

## IMPLEMENTATION STATUS (Live)

This spec is the target. The **current implementation status** is tracked in `ROAMIO_PROGRESS.md`.

As of the latest progress note:
- The app is wired with **Redux Toolkit + redux-persist (MMKV)** in `src/App.jsx` / `src/store/*`.
- A working “free” itinerary generator exists using **OpenStreetMap** (Nominatim geocode + Overpass POIs) and `src/utils/freeItinerary.js`.
- `src/screens/Itinerary/*` renders stored itineraries and supports visited toggles + stop detail notes.

---

## 1. PROJECT OVERVIEW

| Property | Value |
|---|---|
| App Name | Roamio |
| Platform | iOS + Android |
| Framework | React Native CLI (NOT Expo managed — use Expo bare workflow or pure RN CLI) |
| Architecture | React Native New Architecture (Fabric + TurboModules + JSI) — enabled from day 1 |
| Language | JavaScript (strict mode — `"strict": true` in tsconfig) |
| JS Engine | Hermes (mandatory) |
| Min iOS | 15.0 |
| Min Android | API 26 (Android 8.0) |
| Node | 20+ LTS |

---

## 2. DESIGN SYSTEM & VISUAL DIRECTION

### 2.1 Overall Aesthetic
- **Style**: Modern luxury travel — think Airbnb meets Apple Maps meets Notion
- **Feel**: Clean, airy, confident. Premium without being cold.
- **Motion philosophy**: Purposeful animations only. Every transition tells a story. Physics-based spring animations everywhere (no linear/ease-in-out on interactive elements).
- **Dark mode**: Full support from day 1 using React Native's `useColorScheme`

### 2.2 Color Palette

```js
// src/theme/colors.js

export const colors = {
  // Primary brand
  primary: '#1A6BFF',         // Electric blue — CTAs, active states
  primaryLight: '#EBF1FF',    // Light tint for backgrounds
  primaryDark: '#0047CC',     // Pressed state

  // Accent
  accent: '#FF6B35',          // Warm coral — highlights, badges
  accentLight: '#FFF0EB',

  // Neutrals (light mode)
  background: '#F8F7F4',      // Warm off-white — NOT pure white
  surface: '#FFFFFF',         // Cards, sheets
  surfaceElevated: '#FFFFFF',
  border: 'rgba(0,0,0,0.08)',
  borderStrong: 'rgba(0,0,0,0.15)',

  // Text (light mode)
  textPrimary: '#0F0F0F',
  textSecondary: '#6B6B6B',
  textTertiary: '#A0A0A0',
  textInverse: '#FFFFFF',

  // Semantic
  success: '#00B67A',
  successLight: '#E6FBF3',
  warning: '#F59E0B',
  warningLight: '#FFFBEB',
  danger: '#EF4444',
  dangerLight: '#FEF2F2',

  // Map specific
  mapOverlay: 'rgba(15, 15, 15, 0.6)',

  // Dark mode equivalents (used in darkColors object)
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
// Use react-native-google-fonts or bundle fonts manually

export const fonts = {
  // Display / headings — use "Sora" (modern, geometric, travel-forward)
  display: 'Sora-Bold',        // 700
  heading: 'Sora-SemiBold',   // 600
  subheading: 'Sora-Medium',  // 500

  // Body — use "DM Sans" (clean, readable at small sizes)
  bodyRegular: 'DMSans-Regular',   // 400
  bodyMedium: 'DMSans-Medium',     // 500
  bodySemibold: 'DMSans-SemiBold', // 600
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
export const spacing = {
  xs: 4, sm: 8, md: 12, base: 16, lg: 20, xl: 24, xxl: 32, xxxl: 48
};

export const radius = {
  sm: 8, md: 12, lg: 16, xl: 24, full: 9999
};
```

### 2.5 Shadows

```js
// src/theme/shadows.js
// Use react-native-shadow-2 for cross-platform shadows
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

| Package | Version | Purpose |
|---|---|---|
| `react-native` | 0.76+ | Framework (New Architecture default) |
| `javascript` | 5.x | Language |
| `hermes-engine` | bundled | JS engine |

### 3.2 Navigation

| Package | Purpose |
|---|---|
| `@react-navigation/native` | Navigation core |
| `@react-navigation/native-stack` | Native stack (uses native UINavigationController / Fragment) |
| `@react-navigation/bottom-tabs` | Tab bar |
| `react-native-screens` | Native screen containers (MUST enable) |
| `react-native-safe-area-context` | Safe area insets |

> Use `NativeStackNavigator` — NOT `StackNavigator`. NativeStack uses actual native navigation primitives giving 60fps transitions for free.

### 3.3 Animations (CRITICAL for smoothness)

| Package | Purpose |
|---|---|
| `react-native-reanimated` | 3.x — ALL animations must use this, never `Animated` API |
| `react-native-gesture-handler` | All gestures — wrap root in `GestureHandlerRootView` |
| `@shopify/flash-list` | High-performance list (replaces FlatList everywhere) |
| `react-native-skia` | Custom drawing — charts, progress rings, map overlays |
| `lottie-react-native` | Lottie JSON animations for loading states, success screens |

> **Rule**: NEVER use the built-in `Animated` API. Always Reanimated 3. Run all animation worklets on the UI thread using `useAnimatedStyle`, `useSharedValue`, `withSpring`, `withTiming`.

### 3.4 Maps

| Package | Purpose |
|---|---|
| `react-native-maps` | Google Maps (iOS + Android) |
| `@mapbox/mapbox-sdk` | Optional: offline tile caching |

### 3.5 Camera & Sensors

| Package | Purpose |
|---|---|
| `react-native-vision-camera` | v4 — Camera frame processing |
| `react-native-sensors` | Accelerometer, gyroscope, compass |
| `@react-native-community/geolocation` | GPS location |
| `react-native-compass-heading` | Device compass bearing |

### 3.6 Storage

| Package | Purpose |
|---|---|
| `react-native-mmkv` | Ultra-fast key-value storage (replaces AsyncStorage) |
| `watermelondb` | Offline-first relational DB for trips/itineraries |
| `@react-native-async-storage/async-storage` | Fallback only |

### 3.7 State Management

| Package | Purpose |
|---|---|
| `@reduxjs/toolkit` | App state via slices + **RTK Query** for server state |
| `react-redux` | React bindings for Redux |
| `redux-persist` | Persist selected slices across app restarts |
| `react-native-mmkv` | Persist storage backend (fast, synchronous) |
| `immer` | Immutable updates (Redux Toolkit uses Immer internally) |

### 3.8 Networking & APIs

| Package | Purpose |
|---|---|
| `axios` | HTTP client with interceptors |
| `@react-native-community/netinfo` | Network connectivity detection |

### 3.9 UI Components

| Package | Purpose |
|---|---|
| `react-native-bottom-sheet` | Gorhom bottom sheet (multi-snap, smooth) |
| `react-native-image-colors` | Extract dominant color from place images |
| `react-native-blur` | BlurView for glassmorphism effects |
| `react-native-linear-gradient` | Gradients on cards/headers |
| `react-native-vector-icons` | Icons (use Phosphor or Lucide icon set) |
| `react-native-haptic-feedback` | Haptic responses on interactions |
| `react-native-fast-image` | Cached image loading |
| `react-native-image-picker` | Journal photo picker |
| `react-native-permissions` | Permission handling |
| `react-native-tts` | Text-to-speech for landmark narration |
| `react-native-date-picker` | Native date picker |

### 3.10 Performance & DX

| Package | Purpose |
|---|---|
| `react-native-flipper` | Debugging (dev only) |
| `@react-native-firebase/perf` | Performance monitoring (optional) |
| `babel-plugin-react-native-reanimated` | Required for Reanimated |
| `react-native-new-arch-helper` | Verify New Architecture is active |

---

## 4. PROJECT FOLDER STRUCTURE

```
roamio/
├── android/
├── ios/
├── src/
│   ├── api/                      # All API call functions
│   │   ├── gemini.js             # Gemini helpers (implemented; requires key)
│   │   ├── nominatim.js          # OSM geocoding (implemented; no key)
│   │   └── overpass.js           # OSM POI search (implemented; no key)
│   │
│   ├── components/               # Reusable UI components
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Chip.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── SkeletonLoader.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── Avatar.jsx
│   │   │   └── Badge.jsx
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
│   │       ├── BudgetDonut.jsx    # Skia-based
│   │       └── WeatherBar.jsx     # Skia-based
│   │
│   ├── screens/                  # All screens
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
│   │   ├── Weather/              # Spec target (not implemented yet in code)
│   │   │   └── WeatherScreen.jsx
│   │   ├── Budget/               # Spec target (not implemented yet in code)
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
│   │   └── types.js              # Typed navigation params
│   │
│   ├── store/                    # Redux Toolkit + persistence
│   │   ├── store.js              # configureStore + redux-persist (MMKV)
│   │   ├── hooks.js              # typed hooks
│   │   ├── mmkvPersistStorage.js  # redux-persist storage adapter (MMKV)
│   │   ├── slices/
│   │   │   ├── userSlice.js
│   │   │   ├── tripSlice.js
│   │   │   └── budgetSlice.js
│   │   └── api/
│   │       └── apiSlice.js        # RTK Query base (endpoints added over time)
│   │
│   ├── hooks/                    # Spec target (not implemented yet in code)
│   │   ├── useLocation.js
│   │   ├── useWeather.js
│   │   ├── useItinerary.js
│   │   ├── useOfflineSync.js
│   │   ├── useCompass.js
│   │   └── useAIStream.js        # Streaming AI responses
│   │
│   ├── theme/
│   │   ├── colors.js
│   │   ├── typography.js
│   │   ├── spacing.js
│   │   ├── shadows.js
│   │   └── index.js
│   │
│   ├── utils/
│   │   ├── freeItinerary.js      # Current: OSM POIs → basic itinerary (implemented)
│   │   └── storage.js            # MMKV wrapper (implemented)
│   │
│   ├── types/
│   │   ├── trip.js
│   │   ├── itinerary.js
│   │   ├── place.js
│   │   ├── weather.js
│   │   └── user.js
│   │
│   ├── constants/
│   │   ├── api.js                # API keys, base URLs
│   │   ├── categories.js         # Travel categories
│   │   └── config.js
│   │
│   └── App.jsx
│
├── assets/
│   ├── fonts/                    # Sora + DM Sans font files
│   ├── images/
│   ├── animations/               # Lottie JSON files
│   └── icons/
│
├── .env                          # API keys (never commit)
├── .env.example
├── tsconfig.json
├── babel.config.js
└── package.json
```

---

## 5. DATA MODELS (JavaScript Types)

```js
// src/types/trip.js

export interface Trip {
  id: string;
  destination: string;
  country: string;
  countryCode: string;          // For flag emoji + currency
  coverImageUrl: string;
  startDate: string;            // ISO 8601
  endDate: string;
  status: 'planning' | 'active' | 'completed';
  travelStyle: TravelStyle[];
  groupSize: number;
  groupType: 'solo' | 'couple' | 'friends' | 'family';
  budgetTotal: number;
  budgetCurrency: string;
  createdAt: string;
  itinerary: ItineraryDay[];
}

export type TravelStyle = 
  | 'adventure' | 'culture' | 'food' | 'nature' 
  | 'luxury' | 'budget' | 'nightlife' | 'relaxation';

// src/types/itinerary.js

export interface ItineraryDay {
  id: string;
  tripId: string;
  dayNumber: number;
  date: string;
  theme: string;                // e.g. "Old Town & Temples"
  stops: ItineraryStop[];
}

export interface ItineraryStop {
  id: string;
  dayId: string;
  order: number;
  name: string;
  category: StopCategory;
  description: string;          // AI-generated
  address: string;
  coordinates: LatLng;
  imageUrl: string;
  estimatedDuration: number;    // minutes
  estimatedCost: number;
  openingHours?: string;
  rating?: number;
  timeSlot: 'morning' | 'afternoon' | 'evening';
  transportFromPrevious?: TransportInfo;
  isVisited: boolean;
  userNotes?: string;
}

export type StopCategory = 
  | 'attraction' | 'restaurant' | 'cafe' | 'accommodation' 
  | 'transport' | 'shopping' | 'nature' | 'hidden_gem';

export interface TransportInfo {
  mode: 'walk' | 'taxi' | 'metro' | 'bus' | 'tuk-tuk';
  durationMinutes: number;
  distanceKm: number;
}

export interface LatLng {
  latitude: number;
  longitude: number;
}

// src/types/weather.js

export interface WeatherData {
  destination: string;
  current: CurrentWeather;
  forecast: DayForecast[];
  packingSuggestions: string[];
}

export interface CurrentWeather {
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  windKph: number;
  condition: WeatherCondition;
  uvIndex: number;
}

export interface DayForecast {
  date: string;
  maxTempC: number;
  minTempC: number;
  condition: WeatherCondition;
  precipitationMm: number;
  activityScore: number;        // 0-100, AI-derived
}

export type WeatherCondition = 
  | 'sunny' | 'partly_cloudy' | 'cloudy' | 'rainy' 
  | 'stormy' | 'snowy' | 'foggy' | 'windy';

// src/types/user.js

export interface UserPreferences {
  name: string;
  travelStyles: TravelStyle[];
  budgetLevel: 'backpacker' | 'mid-range' | 'luxury';
  defaultCurrency: string;
  temperatureUnit: 'celsius' | 'fahrenheit';
  notificationsEnabled: boolean;
  hasCompletedOnboarding: boolean;
}
```

---

## 6. API INTEGRATION LAYER

### 6.1 Gemini AI API

```js
// src/api/gemini.js

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const MODEL = 'gemini-1.5-flash';  // Fast + free tier generous

export interface TripGenerationInput {
  destination: string;
  startDate: string;
  endDate: string;
  travelStyles: string[];
  groupType: string;
  groupSize: number;
  budgetLevel: string;
  budgetAmount: number;
  currency: string;
}

// NON-STREAMING: Full itinerary generation
export async function generateItinerary(input: TripGenerationInput): Promise<ItineraryDay[]> {
  const prompt = buildItineraryPrompt(input);
  
  const response = await axios.post(
    `${GEMINI_BASE_URL}/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',  // Force JSON output
      }
    }
  );
  
  const jsonText = response.data.candidates[0].content.parts[0].text;
  return JSON.parse(jsonText);
}

// STREAMING: For the "AI is writing your plan" UX
export async function* generateItineraryStream(
  input: TripGenerationInput
): AsyncGenerator<string> {
  const prompt = buildItineraryPrompt(input);
  
  const response = await fetch(
    `${GEMINI_BASE_URL}/models/${MODEL}:streamGenerateContent?alt=sse&key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.8, maxOutputTokens: 4096 }
      })
    }
  );

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value);
    const lines = chunk.split('\n').filter(l => l.startsWith('data: '));
    for (const line of lines) {
      try {
        const data = JSON.parse(line.slice(6));
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) yield text;
      } catch {}
    }
  }
}

function buildItineraryPrompt(input: TripGenerationInput): string {
  const days = Math.ceil(
    (new Date(input.endDate).getTime() - new Date(input.startDate).getTime()) 
    / (1000 * 60 * 60 * 24)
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

// Packing list generation
export async function generatePackingList(
  destination: string,
  weather: WeatherData,
  travelStyles: string[],
  durationDays: number
): Promise<string[]> {
  const prompt = `
Generate a practical packing list for a ${durationDays}-day trip to ${destination}.
Weather: ${JSON.stringify(weather.current)}
Travel style: ${travelStyles.join(', ')}
Return JSON array of strings only: ["item1", "item2", ...]
`;
  const response = await axios.post(
    `${GEMINI_BASE_URL}/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    { contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' } }
  );
  return JSON.parse(response.data.candidates[0].content.parts[0].text);
}

// Standup / daily summary generation
export async function generateDailySummary(
  completedStops: ItineraryStop[],
  date: string,
  destination: string
): Promise<string> {
  const prompt = `
Write a warm, 3-sentence travel journal summary for today in ${destination}.
Visited: ${completedStops.map(s => s.name).join(', ')}.
Date: ${date}
Write in second person ("You started your day at..."). Make it vivid and personal.
Return plain text only.
`;
  const response = await axios.post(
    `${GEMINI_BASE_URL}/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    { contents: [{ parts: [{ text: prompt }] }] }
  );
  return response.data.candidates[0].content.parts[0].text;
}
```

### 6.2 Open-Meteo Weather API (Free, No Key)

```js
// src/api/openMeteo.js

export async function fetchWeather(
  latitude: number,
  longitude: number
): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,uv_index` +
    `&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum` +
    `&timezone=auto&forecast_days=7`;

  const { data } = await axios.get(url);
  return transformWeatherResponse(data);
}

function transformWeatherResponse(raw: any): WeatherData {
  const wmoToCondition = (code: number): WeatherCondition => {
    if (code === 0) return 'sunny';
    if (code <= 3) return 'partly_cloudy';
    if (code <= 48) return 'cloudy';
    if (code <= 67) return 'rainy';
    if (code <= 77) return 'snowy';
    return 'stormy';
  };
  
  return {
    destination: '',
    current: {
      temperatureC: raw.current.temperature_2m,
      feelsLikeC: raw.current.temperature_2m - 2,
      humidity: raw.current.relative_humidity_2m,
      windKph: raw.current.wind_speed_10m,
      condition: wmoToCondition(raw.current.weather_code),
      uvIndex: raw.current.uv_index ?? 0,
    },
    forecast: raw.daily.time.map((date: string, i: number) => ({
      date,
      maxTempC: raw.daily.temperature_2m_max[i],
      minTempC: raw.daily.temperature_2m_min[i],
      condition: wmoToCondition(raw.daily.weather_code[i]),
      precipitationMm: raw.daily.precipitation_sum[i],
      activityScore: calculateActivityScore(raw.daily, i),
    })),
    packingSuggestions: [],
  };
}

function calculateActivityScore(daily: any, index: number): number {
  const noRain = daily.precipitation_sum[index] < 5 ? 40 : 0;
  const goodTemp = daily.temperature_2m_max[index] > 15 && 
                   daily.temperature_2m_max[index] < 32 ? 40 : 20;
  const clearSky = daily.weather_code[index] < 50 ? 20 : 0;
  return noRain + goodTemp + clearSky;
}
```

### 6.3 OpenTripMap API (POIs)

```js
// src/api/openTripMap.js

const OTM_KEY = process.env.OPENTRIPMAP_KEY;  // Free tier: 5000 req/day
const BASE = 'https://api.opentripmap.com/0.1/en/places';

export async function fetchNearbyPOIs(
  lat: number,
  lng: number,
  radiusMeters: number = 500,
  kinds: string = 'interesting_places'
): Promise<POIFeature[]> {
  const { data } = await axios.get(`${BASE}/radius`, {
    params: { 
      radius: radiusMeters, lon: lng, lat, 
      kinds, limit: 20, apikey: OTM_KEY 
    }
  });
  return data.features;
}

export async function fetchPOIDetail(xid: string): Promise<POIDetail> {
  const { data } = await axios.get(`${BASE}/xid/${xid}`, {
    params: { apikey: OTM_KEY }
  });
  return data;
}
```

### 6.4 Wikipedia API (Landmark Narration)

```js
// src/api/wikipedia.js

export async function fetchLandmarkInfo(name: string): Promise<{
  summary: string;
  imageUrl?: string;
  url: string;
}> {
  const searchRes = await axios.get(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`
  );
  return {
    summary: searchRes.data.extract,
    imageUrl: searchRes.data.thumbnail?.source,
    url: searchRes.data.content_urls?.mobile?.page,
  };
}

// Geocoding — get city coordinates from name
export async function geocodeDestination(query: string): Promise<{
  name: string; latitude: number; longitude: number; country: string;
}> {
  const { data } = await axios.get(
    `https://nominatim.openstreetmap.org/search`,
    { params: { q: query, format: 'json', limit: 1 },
      headers: { 'User-Agent': 'Roamio/1.0' } }
  );
  if (!data[0]) throw new Error('Destination not found');
  return {
    name: data[0].display_name.split(',')[0],
    latitude: parseFloat(data[0].lat),
    longitude: parseFloat(data[0].lon),
    country: data[0].display_name.split(',').at(-1)?.trim() ?? '',
  };
}
```

---

## 7. SCREEN-BY-SCREEN SPECIFICATION

---

### SCREEN 1: Welcome / Splash

**Purpose**: First launch only. Sets tone. Must be beautiful.

**UI Design**:
- Full-screen layout with a curated destination image carousel (3–4 stunning travel photos as local assets)
- Image slides auto-advance every 4 seconds with a crossfade transition using Reanimated
- Bottom overlay: dark-to-transparent linear gradient so text is legible
- Large `h1` headline: "Your AI Travel Companion" — Sora Bold, white
- Subtitle: "Plan smarter. Explore deeper." — DM Sans, white 80% opacity
- Single CTA button: "Start Exploring" — primary blue, pill shape, 56px height
- Bottom: "Already have trips? Sign in" — small text link
- Animated floating particles or subtle parallax on image scroll

**Animations**:
- On mount: staggered fade-in of headline → subtitle → button (150ms delays each) using `withTiming` + `FadeInDown` from Reanimated Layout Animations
- Button: spring scale on press (`withSpring({ damping: 15, stiffness: 300 })`)
- Background image: slow Ken Burns zoom using `withRepeat(withTiming(1.05, { duration: 6000 }), -1, true)`

---

### SCREEN 2: Onboarding — Preferences (3-step stepper)

**Purpose**: Collect travel style, group info, budget. Stored in MMKV immediately.

**UI Design**:
- Step indicator at top: 3 dots, active dot expands to pill with step number
- Each step slides in from right using Reanimated shared element
- Step 1 — "What kind of traveller are you?": Grid of 8 travel style cards (adventure, culture, food, nature, luxury, budget, nightlife, relaxation). Each card has an icon + label. Multi-select. Selected card gets primary blue border + light blue fill. Tap triggers haptic feedback.
- Step 2 — "Who's travelling?": Group type selector (Solo / Couple / Friends / Family) as large horizontally scrollable cards with illustrations. Below: a number stepper for group size.
- Step 3 — "What's your budget range?": Destination search field (autocomplete using Nominatim). Then 3 budget tier cards: Backpacker / Mid-range / Luxury with price range examples.
- Progress bar at top animates width smoothly between steps
- "Continue" button fixed at bottom above safe area

**Animations**:
- Style cards: bounce scale on select (`withSpring`)
- Page transition: `translateX` slide + opacity fade simultaneously
- Progress bar: `withTiming(progress, { duration: 300, easing: Easing.out(Easing.cubic) })`

---

### SCREEN 3: Home

**Purpose**: Hub screen. Shows active trip, upcoming trips, quick actions.

**UI Design**:
- Header: "Good morning, [Name] 👋" (time-based greeting), settings icon top right
- **Active Trip Card** (if exists): Full-width hero card with destination cover photo. Gradient overlay at bottom. Shows destination name (h2), dates, days remaining pill, progress bar showing % of stops visited. Tap → Itinerary screen.
- **Quick Actions Row**: 4 icon buttons in a row — New Trip, Map, Camera Guide, Journal. Each is a rounded square with icon + label below.
- **Upcoming Trips Section**: Horizontal scroll of `TripCard` components — smaller, show destination + dates + a color accent derived from the cover image using `react-native-image-colors`.
- **Weather Peek Widget**: Compact card showing current destination weather (if active trip), temperature, condition icon, and "See forecast" CTA.
- **Empty state** (no trips yet): Illustrated empty state with Lottie animation, "Plan your first trip" CTA button.

**Animations**:
- Screen entry: FlashList items animate in with staggered `FadeInDown` (interval: 60ms each)
- Pull-to-refresh: Custom animated refresh indicator using Reanimated
- Active trip card: parallax effect on scroll — cover image moves at 0.3x scroll speed using `useAnimatedScrollHandler`

---

### SCREEN 4: Trip Builder

**Purpose**: User creates a new trip. The most important flow in the app.

**UI Design**:
- Full-screen form with sections that expand vertically as completed
- **Section 1 — Destination**: Search input with autocomplete dropdown. Shows flag emoji + city name + country in results. On select: destination "locks in" with a satisfying check animation and shows a small map preview thumbnail.
- **Section 2 — Dates**: Two date pickers (Depart / Return) side by side. Selected dates show as pill badges. Duration auto-calculates: "7 nights" appears with animation.
- **Section 3 — Preferences**: Compact version of style chips (horizontal scroll). Group type mini-selector.
- **Section 4 — Budget**: Slider input (Reanimated-based custom slider) with currency selector. Tier label updates as user drags: "Backpacker → Mid-range → Luxury".
- **Generate Button**: Full-width, 60px, primary blue. Label: "Build My Itinerary with AI ✦". On press: haptic impact + navigates to AI Generating screen.

**Validation**: Each section has inline validation. Incomplete sections show a soft warning pill, not aggressive red errors.

---

### SCREEN 5: AI Generating Screen

**Purpose**: Shown while Gemini generates the itinerary. Must be beautiful, not a plain spinner.

**UI Design**:
- Full-screen immersive layout
- Background: a blurred, animated cover photo of the destination
- Center: Lottie animation of a globe with travel dashes (use free Lottie file or create with Skia path animations)
- Streaming text area below animation: shows the AI's response streaming character by character using the `useAIStream` hook. Shows sentences as they appear, giving the feeling the AI is "thinking".
- Progress indicator: 4 steps shown as pills — "Researching destination → Building route → Optimizing timing → Finalizing plan" — each illuminates as generation progresses (simulate with timers if streaming doesn't give exact phases)
- Fun facts about the destination scroll up slowly in the background (fetch from Wikipedia)
- Cancel button at bottom (small, unobtrusive)

**Animations**:
- Destination image: animated zoom-in blur (Skia blur filter or BlurView)
- Streaming text: each character fades in with `withTiming(1, { duration: 30 })`
- Step pills: `withSpring` scale when activating

---

### SCREEN 6: Itinerary View

**Purpose**: The core view. User sees and manages their full trip plan.

**UI Design**:
- Sticky header: destination name, date range, weather mini-widget
- **Day selector**: Horizontal pill row showing "Day 1", "Day 2"... Active day scrolls FlashList to that section. Uses Reanimated for the active indicator sliding between pills.
- **Itinerary FlashList**: `SectionList`-style layout with day headers and stop items beneath
- **Day Header**: Shows day number, date, theme (e.g. "Old Town & Temples"), and a weather icon for that day
- **Stop Item Card**: Left side has a vertical timeline line connecting stops. Each stop has: category icon (colored circle), stop name (h4), duration pill, cost pill, short description, and a transport connector between stops ("🚶 8 min walk → next stop")
- **Stop Card Actions** (swipe left to reveal): Edit note, Skip, Swap with AI suggestion
- Long press on stop → enters drag mode (DraggableFlatList). Dragging a stop shows a "ghost" at original position and elevated card at dragged position.
- Bottom "Today's Map" floating button — opens Map screen filtered to today's stops

**Animations**:
- Day tab indicator: `useSharedValue` driven sliding underline/background
- Stop item entry: `FadeInLeft` staggered
- Drag handle: `withSpring` elevation increase on pick up
- Swipe actions: Reanimated swipeable with rubber-band overshoot

---

### SCREEN 7: Map Screen

**Purpose**: Live navigation + overview of all trip stops.

**UI Design**:
- Full-screen `react-native-maps` MapView with Google Maps
- Map style: Use a custom JSON map style (import from `snazzymaps.com` — use the "Pale Dawn" or "Clean Grey" style for a premium feel)
- **Custom Markers**: Not default pins. Each marker is a small rounded pill with the stop category icon + name abbreviated. Active/selected marker is larger with a shadow.
- **Animated route polyline**: Draws with an animated dash effect using Reanimated when the screen loads
- **Bottom sheet** (`@gorhom/bottom-sheet`): 3 snap points — collapsed (just handle + current location label), half (list of today's stops), full (complete stop detail)
- Bottom sheet content at half: FlashList of today's stops as horizontal swipeable cards
- **User location**: Animated pulsing blue dot
- **Floating controls**: Compass reset button, zoom to fit all markers button, toggle satellite/standard view

**Animations**:
- Polyline draw: Animated `strokeDashoffset` using Reanimated + SVG polyline
- Marker appear: `ZoomIn` layout animation with stagger
- Bottom sheet: native-driver driven by `@gorhom/bottom-sheet` (already Reanimated-based)
- Camera pan: smooth `animateToRegion` with 600ms duration

---

### SCREEN 8: Camera Guide (AR-Lite)

**Purpose**: Point camera at a landmark to identify and narrate it.

**UI Design**:
- Full-screen VisionCamera view
- Overlay UI (rendered on top of camera):
  - Top bar: back button, "Point at a landmark" instructional text (fades after 3 seconds)
  - Crosshair/focus indicator in center: animated scanning rectangle that pulses when detecting
  - **Detection result card** (slides up from bottom when a landmark is detected): BlurView frosted glass card showing — landmark name (h2), distance badge, Wikipedia excerpt (2 sentences), "Narrate" button (triggers TTS), "Add to Journal" button
  - Landmark name floats as an overlay above the detection card, positioned near the center of frame
  - If no landmark found nearby (within 200m): show "Walk closer to a landmark" message

**Logic**:
- On screen open: get GPS location + compass heading every 2 seconds
- Query `fetchNearbyPOIs` with 200m radius
- Use compass bearing to determine which POI is most likely in the camera's field of view (±30° bearing match)
- Fetch Wikipedia summary for matched POI
- Display result with smooth `FadeInUp` animation
- TTS: use `react-native-tts` to speak the summary at natural pace

**Animations**:
- Scanning crosshair: continuous animated border trace using Skia path animation
- Result card: `SlideInDown` + `BlurView` fade-in
- Narrating indicator: animated audio wave bars (Skia) while TTS is speaking

---

### SCREEN 9: Weather Screen

**Purpose**: Full weather detail for the destination.

**UI Design**:
- **Hero section**: Large temperature display (Sora Bold, 72px), condition label, city name. Background color changes based on condition (sunny → warm amber tint, rainy → cool blue tint) — animated with `withTiming` color interpolation.
- **Current details row**: 4 metric cards in a row — Humidity, Wind, UV Index, Feels Like — each with icon + value.
- **7-Day Forecast**: Vertical list of day rows. Each row: day name, condition icon, activity score bar (Skia), min/max temperature.
- **Activity Score bar**: Color-coded horizontal bar (green = great day, amber = okay, red = poor). Animated fill using Reanimated on mount.
- **Packing List section**: Expandable card showing AI-generated packing list. Items appear with stagger animation.
- **Best time to visit**: Compact bar chart (Skia) showing month-by-month activity scores using historical averages.

---

### SCREEN 10: Budget Tracker

**Purpose**: Log and track expenses during the trip.

**UI Design**:
- **Hero**: Large "Spent vs Budget" display. Shows e.g. "₹12,400 / ₹45,000". Below it: a Skia-drawn progress arc (donut half) that fills as budget depletes. Color transitions from green → amber → red at 70% and 90%.
- **Category breakdown**: 6 category rows (Food, Transport, Accommodation, Activities, Shopping, Other). Each has: icon, category name, amount spent, horizontal mini-bar showing proportion.
- **Skia Donut Chart**: Full animated donut chart below showing spend by category. Segments animate in sequentially on mount.
- **Add Expense FAB**: Floating action button bottom right. Tapping opens a bottom sheet with: amount input (large numpad-style), category selector, note field, date picker.
- **Recent expenses FlashList**: Below the chart — scrollable list of expense entries with swipe-to-delete.

**Animations**:
- Progress arc: `withTiming` on mount, `withSpring` on new expense added
- Donut segments: each segment draws with staggered `withDelay(withTiming(...))`
- FAB: `withSpring` scale bounce on press
- New expense item: `FadeInRight` list animation

---

### SCREEN 11: Travel Journal

**Purpose**: Daily photo + note diary.

**UI Design**:
- **Timeline layout**: Left-aligned vertical timeline line. Each entry is a card offset to the right of the timeline.
- **Entry Card**: Cover photo (full-width, 160px height, rounded), date pill, AI-generated day summary text, photo count badge, mood chip (user selected).
- **No entries state**: Lottie animation of a notebook + "Start documenting your adventure" CTA.
- **Add Entry FAB**: Navigates to `JournalEntryScreen`.

**JournalEntryScreen UI**:
- Full-screen editor feel
- Date header auto-fills to today
- **Photo grid**: Tappable + grid. Shows "+" tile to add more. Tapping existing photo opens full-screen preview with swipe-to-dismiss (gesture handler pan).
- **Note field**: Multi-line text input with placeholder "How was today? What surprised you?"
- **Mood selector**: Row of 5 emoji-backed chips (Amazing / Good / Okay / Tired / Challenging)
- **Stops visited**: Chips for today's itinerary stops — tap to mark as visited
- **"Generate summary with AI" button**: Calls Gemini with today's stops + notes and fills a summary text below. Stream the response character-by-character.
- Save button top right

---

### SCREEN 12: Settings

**Purpose**: Preferences, profile, app configuration.

**UI Design**:
- Clean grouped list style (like iOS Settings but custom-styled)
- Sections: Profile / App Preferences / Display / Data & Storage / About
- Profile section: Avatar circle with initials, name field, travel style chips (editable)
- Toggle rows: smooth custom toggle using Reanimated (thumb slides with spring)
- Currency picker: bottom sheet with searchable list of currencies
- "Clear cached data" with confirmation alert
- App version at bottom
- Dark mode toggle that immediately applies to the entire app

---

## 8. NAVIGATION STRUCTURE

```js
// src/navigation/types.js

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
};

export type OnboardingStackParamList = {
  Welcome: undefined;
  Preferences: undefined;
  Permissions: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  MapTab: undefined;
  CameraTab: undefined;
  JournalTab: undefined;
  SettingsTab: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  TripBuilder: undefined;
  AIGenerating: { tripInput: TripGenerationInput };
  Itinerary: { tripId: string };
  StopDetail: { stop: ItineraryStop; tripId: string };
  Weather: { destination: string; lat: number; lng: number };
  Budget: { tripId: string };
};
```

**Tab Bar Design**:
- Custom tab bar component (do NOT use default React Navigation tab bar)
- Floating pill design: rounded rectangle centered at screen bottom, above safe area, with subtle shadow
- 5 tabs: Home, Map, Camera (center — larger, accent colored), Journal, Settings
- Active tab: icon fills (solid), label shows, indicator dot below icon
- Camera tab: circular, primary blue background, white camera icon — elevated above the bar
- Tab bar blur background using BlurView
- Active indicator: small animated dot slides between tabs using `useSharedValue`

---

## 9. STATE MANAGEMENT

```js
// src/store/store.js

import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import { mmkvPersistStorage } from '@store/mmkvPersistStorage';
import userReducer from '@store/slices/userSlice';
import tripReducer from '@store/slices/tripSlice';
import budgetReducer from '@store/slices/budgetSlice';
import { api, apiMiddleware } from '@store/api/apiSlice';

const rootReducer = combineReducers({
  user: userReducer,
  trips: tripReducer,
  budget: budgetReducer,
  [api.reducerPath]: api.reducer,
});

const persistConfig = {
  key: 'roamio',
  storage: mmkvPersistStorage,
  whitelist: ['user', 'trips', 'budget'],
  version: 1,
};

export const store = configureStore({
  reducer: persistReducer(persistConfig, rootReducer),
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }).concat(apiMiddleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
```

```js
// src/store/mmkvPersistStorage.js — MMKV adapter for redux-persist

import type { Storage } from 'redux-persist';
import { MMKV } from 'react-native-mmkv';

const mmkv = new MMKV({ id: 'roamio' });

export const mmkvPersistStorage: Storage = {
  setItem: (key, value) => {
    mmkv.set(key, value);
    return Promise.resolve(true);
  },
  getItem: key => Promise.resolve(mmkv.getString(key) ?? null),
  removeItem: key => {
    mmkv.delete(key);
    return Promise.resolve();
  },
};
```

**Implementation note (current repo)**:
- The app uses **Redux Toolkit** + `redux-persist` (MMKV) and is wired in `src/App.jsx` via `Provider` + `PersistGate`.
- There is a legacy `src/store/useAppStore.js` (Zustand) file in the repo; it’s not the main state path.

---

## 10. PERFORMANCE REQUIREMENTS

These are non-negotiable. The app must pass every one:

### 10.1 Animation Performance
- ALL animations must run on the UI thread via Reanimated worklets
- NEVER call `setState` inside an animation callback — use `runOnJS` only when absolutely necessary
- Test with `InteractionManager.runAfterInteractions` for heavy computations after navigation transitions
- Lists must use `FlashList` exclusively — zero `FlatList` usage
- All images must use `FastImage` with appropriate caching strategy
- Memoize all list item components with `React.memo`
- Use `useCallback` on all event handlers passed to list items

### 10.2 App Launch
- Enable Hermes bytecode caching
- Lazy-load screens not in the critical path (Budget, Journal, Settings) using `React.lazy` + `Suspense`
- Do NOT import heavy libraries (Skia, VisionCamera) at the module level in non-map/non-camera screens

### 10.3 Map Performance
- Cluster markers at zoom levels below 12 using `react-native-maps` built-in clustering
- Debounce map region change handlers (300ms)
- Limit visible markers to current day's stops by default
- Use `removeClippedSubviews={true}` on all ScrollViews/FlatLists

### 10.4 Image Loading
- All remote images via `FastImage` with `priority: FastImage.priority.normal`
- Hero images (trip cards, destination covers) use `priority: FastImage.priority.high`
- Add `blurhash` placeholder while images load

### 10.5 API Calls
- React Query with `staleTime: 5 * 60 * 1000` (5 min) for weather and POI data
- Retry failed requests with exponential backoff (built into React Query)
- Cache Gemini responses in MMKV keyed by destination + trip params hash
- Never re-call Gemini for an already-generated itinerary

### 10.6 Offline Handling
- Wrap all API calls with a NetInfo check
- Show an `OfflineBanner` component at the top of screens when offline
- All trip/itinerary data readable offline from MMKV
- Queue any user updates (notes, visited marks) and flush when back online

---

## 11. CUSTOM REUSABLE COMPONENTS (BUILD THESE)

### Button Component

```js
// src/components/common/Button.jsx

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}
```
- `primary`: filled blue, white text
- `secondary`: light blue fill (#EBF1FF), blue text
- `ghost`: transparent, bordered
- Loading state: replace label with a small spinning indicator (Reanimated rotation)
- Press animation: `withSpring` scale to 0.97 on `onPressIn`, back on `onPressOut`
- Haptic feedback on press (light impact)

### Skeleton Loader

```js
// src/components/common/SkeletonLoader.jsx
```
- Use Skia `LinearGradient` with animated shimmer effect (moving highlight from left to right)
- Provide preset variants: `SkeletonCard`, `SkeletonText`, `SkeletonImage`
- Do NOT use shimmer libraries — build it custom with Skia for performance

### Bottom Sheet Wrapper

```js
// src/components/common/AppBottomSheet.jsx
```
- Wraps `@gorhom/bottom-sheet`
- Default snap points: `['25%', '50%', '90%']`
- Always add `BlurView` background on iOS
- Backdrop: semi-transparent, tappable to close

### Animated Tab Indicator

```js
// Custom tab bar with sliding indicator
```
- `useSharedValue` tracks active tab index
- `useAnimatedStyle` drives the indicator's `translateX`
- Spring animation with `damping: 20, stiffness: 200`

---

## 12. API KEYS & ENVIRONMENT SETUP

Create `.env` at project root:

```env
# .env (never commit this file)

# Google Maps — Get free from console.cloud.google.com
# Enable: Maps SDK for Android, Maps SDK for iOS, Places API, Directions API
GOOGLE_MAPS_API_KEY=your_key_here

# Gemini AI — Free tier at aistudio.google.com
# Model: gemini-1.5-flash (1500 req/day free)
GEMINI_API_KEY=your_key_here

# OpenTripMap — Free at opentripmap.com (5000 req/day)
OPENTRIPMAP_KEY=your_key_here

# Open-Meteo: NO KEY NEEDED — completely free
# Wikipedia REST API: NO KEY NEEDED — completely free  
# Nominatim geocoding: NO KEY NEEDED — completely free
```

Access in code:
```js
// babel.config.js — add react-native-dotenv plugin
// Then: import { GEMINI_API_KEY } from '@env';
```

---

## 13. BUILD CONFIGURATION

### 13.1 Enable New Architecture

```ruby
# ios/Podfile
ENV['RCT_NEW_ARCH_ENABLED'] = '1'
```

```properties
# android/gradle.properties
newArchEnabled=true
hermesEnabled=true
```

### 13.2 tsconfig.json

```json
{
  "compilerOptions": {
    "strict": true,
    "target": "esnext",
    "module": "commonjs",
    "jsx": "react-native",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@components/*": ["src/components/*"],
      "@screens/*": ["src/screens/*"],
      "@store/*": ["src/store/*"],
      "@theme/*": ["src/theme/*"],
      "@api/*": ["src/api/*"],
      "@utils/*": ["src/utils/*"],
      "@types/*": ["src/types/*"]
    }
  }
}
```

### 13.3 App.jsx Root Setup

```js
// src/App.jsx

import 'react-native-gesture-handler';  // MUST be first import
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import RootNavigator from '@navigation/RootNavigator';
import { enableScreens } from 'react-native-screens';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { persistor, store } from '@store/store';
import FeatherIcon from 'react-native-vector-icons/Feather';

enableScreens(true);

export default function App() {
  React.useEffect(() => {
    // Ensures icon font is loaded (especially on Android debug builds).
    (FeatherIcon as unknown as { loadFont?: () => void | Promise<void> }).loadFont?.();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate persistor={persistor}>
            <BottomSheetModalProvider>
              <NavigationContainer>
                <RootNavigator />
              </NavigationContainer>
            </BottomSheetModalProvider>
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

---

## 14. KEY ANIMATION PATTERNS (Copy-paste ready)

### Spring Button Press

```js
const scale = useSharedValue(1);
const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }]
}));

const onPressIn = () => { scale.value = withSpring(0.96, { damping: 15, stiffness: 300 }); };
const onPressOut = () => { scale.value = withSpring(1, { damping: 15, stiffness: 300 }); };
```

### Staggered List Entry

```js
// On each FlashList item:
import { FadeInDown } from 'react-native-reanimated';

<Animated.View entering={FadeInDown.delay(index * 60).springify()}>
  <StopCard stop={item} />
</Animated.View>
```

### Shimmer Skeleton (Skia)

```js
import { Canvas, Rect, LinearGradient, vec, useValue, useLoop, mix } from '@shopify/react-native-skia';

const ShimmerRect = ({ width, height }: { width: number; height: number }) => {
  const progress = useLoop({ duration: 1200 });
  const x = mix(progress, -width, width * 2);
  return (
    <Canvas style={{ width, height }}>
      <Rect x={0} y={0} width={width} height={height} color="#E0E0E0" />
      <Rect x={0} y={0} width={width} height={height}>
        <LinearGradient
          start={vec(x - width * 0.5, 0)}
          end={vec(x + width * 0.5, 0)}
          colors={['transparent', 'rgba(255,255,255,0.6)', 'transparent']}
        />
      </Rect>
    </Canvas>
  );
};
```

### Scrolling Parallax Header

```js
const scrollY = useSharedValue(0);
const scrollHandler = useAnimatedScrollHandler((event) => {
  scrollY.value = event.contentOffset.y;
});

const headerImageStyle = useAnimatedStyle(() => ({
  transform: [{ translateY: scrollY.value * 0.4 }],  // 0.4 = parallax ratio
  opacity: interpolate(scrollY.value, [0, 200], [1, 0.3], Extrapolate.CLAMP),
}));
```

---

## 15. COMPONENT PATTERNS FOR COMMON UX

### Offline Banner
```js
// Show at top of screens when offline
const { isConnected } = useNetInfo();
{!isConnected && (
  <Animated.View entering={FadeInDown} exiting={FadeOutUp}
    style={[styles.offlineBanner]}>
    <Text>You're offline — showing saved data</Text>
  </Animated.View>
)}
```

### AI Streaming Text
```js
// src/hooks/useAIStream.js
export function useAIStream() {
  const [text, setText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  
  const streamItinerary = async (input: TripGenerationInput) => {
    setIsStreaming(true);
    setText('');
    for await (const chunk of generateItineraryStream(input)) {
      setText(prev => prev + chunk);
    }
    setIsStreaming(false);
  };
  
  return { text, isStreaming, streamItinerary };
}
```

---

## 16. TESTING CHECKLIST

Before submitting or demoing, verify:

- [ ] App cold starts in < 3 seconds on a mid-range Android device
- [ ] All list scrolls are 60fps (verify with Flipper → Performance tab)
- [ ] Itinerary drag-and-drop works smoothly on both iOS and Android
- [ ] Camera guide opens in < 2 seconds and detects nearby POIs correctly
- [ ] Offline mode: disable wifi, all saved trips and itineraries still load
- [ ] AI generation completes within 30 seconds and streams correctly
- [ ] Weather data shows for any destination
- [ ] Budget chart animates on mount and updates when expense is added
- [ ] Dark mode looks correct on all 12 screens
- [ ] No `console.error` or `console.warn` in production build
- [ ] All images display with placeholder while loading
- [ ] Back navigation works correctly from all screens
- [ ] Deep links work: `roamio://trip/:id` opens correct trip

---

## 17. IMPLEMENTATION ORDER (Build in this sequence)

1. **Project setup** — RN CLI, New Architecture enabled, all packages installed, folder structure created, fonts added
2. **Theme system** — colors, typography, spacing, shadows all in `/theme`
3. **Navigation skeleton** — all navigators + empty screen components registered
4. **Common components** — Button, Card, Input, SkeletonLoader (these are used everywhere)
5. **API layer** — all API functions in `/api` with JavaScript types
6. **Redux store** — slices + persistence (`src/store/*`)
7. **Onboarding flow** — Welcome, Preferences, Permissions (3 screens)
8. **Home screen** — with empty state + trip card
9. **Trip Builder + AI Generating** — core creation flow
10. **Itinerary screen** — the most complex screen, take time here
11. **Map screen** — Google Maps integration + bottom sheet
12. **Weather screen** — Open-Meteo integration + Skia charts
13. **Budget screen** — Skia donut chart + expense logging
14. **Camera Guide** — VisionCamera + landmark detection
15. **Journal** — photo picker + AI summary
16. **Settings** — preferences + dark mode
17. **Custom Tab Bar** — polish the navigation
18. **Performance pass** — profile, fix jank, add memoization
19. **Offline testing** — verify all offline flows
20. **Polish pass** — animations, haptics, empty states, error states

---

## 18. FINAL NOTES FOR THE CODING AGENT

- Always use `useCallback` for functions passed as props to child components
- Always use `React.memo` on list items and pure display components
- Never hardcode strings — put them in `constants/strings.js`
- Every screen must have: loading state, error state, empty state, and data state
- API errors must be caught and shown as user-friendly toasts (use `react-native-toast-message`)
- Use `Platform.select` for any platform-specific style differences
- Test on a physical Android device — emulator doesn't show true animation performance
- All async operations must be properly cancelled on component unmount using `AbortController` or React Query's built-in cancellation
- Log every API call in development using an axios interceptor
- The app should be fully usable without creating an account — everything is local-first

---

*End of Roamio Build Specification v1.0*
*Total screens: 12 | APIs: 5 (3 free, no-key) | Backend required: None*
## SECTION 19 — SKELETON LOADERS (Full Specification)

Skeleton loaders must show on EVERY screen while data is loading. Never show a blank white screen or a spinner alone. Use the Skia shimmer pattern from Section 14 as the base engine.

### 19.1 Skeleton Components to Build

```js
// src/components/common/skeletons/SkeletonBase.jsx
// The core shimmer engine — all other skeletons use this

import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Canvas, Rect, LinearGradient, vec } from '@shopify/react-native-skia';
import { useSharedValue, withRepeat, withTiming, useAnimatedReaction, runOnJS } from 'react-native-reanimated';
import { useColors } from '@theme/useColors';

interface SkeletonBoxProps {
  width: number | string;
  height: number;
  borderRadius?: number;
  style?: object;
}

export const SkeletonBox: React.FC<SkeletonBoxProps> = ({
  width, height, borderRadius = 8, style
}) => {
  const colors = useColors();
  const shimmerX = useSharedValue(-200);

  React.useEffect(() => {
    shimmerX.value = withRepeat(
      withTiming(400, { duration: 1400 }),
      -1,
      false
    );
  }, []);

  const resolvedWidth = typeof width === 'number' ? width : 300;

  return (
    <View style={[{ width, height, borderRadius, overflow: 'hidden' }, style]}>
      <Canvas style={{ width: resolvedWidth, height }}>
        <Rect x={0} y={0} width={resolvedWidth} height={height}
          color={colors.dark ? '#2A2A2A' : '#EBEBEB'} />
        <Rect x={0} y={0} width={resolvedWidth} height={height}>
          <LinearGradient
            start={vec(shimmerX.value, 0)}
            end={vec(shimmerX.value + 200, 0)}
            colors={[
              'transparent',
              colors.dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.7)',
              'transparent'
            ]}
          />
        </Rect>
      </Canvas>
    </View>
  );
};
```

### 19.2 Per-Screen Skeleton Layouts

**HomeScreen Skeleton** — shows while trips are loading from MMKV:
```js
// src/components/common/skeletons/HomeScreenSkeleton.jsx
export const HomeScreenSkeleton = () => (
  <View style={{ padding: 16, gap: 16 }}>
    {/* Greeting line */}
    <SkeletonBox width={200} height={28} borderRadius={6} />
    <SkeletonBox width={140} height={16} borderRadius={6} style={{ marginTop: -8 }} />

    {/* Active trip card */}
    <SkeletonBox width="100%" height={200} borderRadius={16} />

    {/* Quick actions row */}
    <View style={{ flexDirection: 'row', gap: 12 }}>
      {[0,1,2,3].map(i => (
        <SkeletonBox key={i} width={72} height={72} borderRadius={16} />
      ))}
    </View>

    {/* Section label */}
    <SkeletonBox width={120} height={14} borderRadius={4} />

    {/* Trip cards horizontal */}
    <View style={{ flexDirection: 'row', gap: 12 }}>
      {[0,1].map(i => (
        <SkeletonBox key={i} width={180} height={140} borderRadius={12} />
      ))}
    </View>
  </View>
);
```

**ItineraryScreen Skeleton** — shows while AI-generated itinerary parses:
```js
export const ItinerarySkeleton = () => (
  <View style={{ padding: 16, gap: 12 }}>
    {/* Day tabs */}
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {[0,1,2,3].map(i => (
        <SkeletonBox key={i} width={64} height={32} borderRadius={20} />
      ))}
    </View>
    {/* Day header */}
    <SkeletonBox width={160} height={20} borderRadius={6} />
    {/* Stop items x4 */}
    {[0,1,2,3].map(i => (
      <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
        <SkeletonBox width={40} height={40} borderRadius={20} />
        <View style={{ flex: 1, gap: 6 }}>
          <SkeletonBox width="70%" height={16} borderRadius={4} />
          <SkeletonBox width="40%" height={12} borderRadius={4} />
          <SkeletonBox width="90%" height={12} borderRadius={4} />
        </View>
      </View>
    ))}
  </View>
);
```

**WeatherScreen Skeleton**:
```js
export const WeatherSkeleton = () => (
  <View style={{ padding: 16, gap: 16, alignItems: 'center' }}>
    <SkeletonBox width={80} height={80} borderRadius={40} />   {/* condition icon */}
    <SkeletonBox width={120} height={56} borderRadius={8} />   {/* temperature */}
    <SkeletonBox width={160} height={18} borderRadius={6} />   {/* city name */}
    <View style={{ flexDirection: 'row', gap: 12, width: '100%' }}>
      {[0,1,2,3].map(i => (
        <SkeletonBox key={i} width="22%" height={72} borderRadius={12} />
      ))}
    </View>
    {[0,1,2,3,4,5,6].map(i => (
      <View key={i} style={{ flexDirection: 'row', gap: 12, width: '100%', alignItems: 'center' }}>
        <SkeletonBox width={48} height={14} borderRadius={4} />
        <SkeletonBox width={24} height={24} borderRadius={12} />
        <SkeletonBox width="40%" height={8} borderRadius={4} />
        <SkeletonBox width={60} height={14} borderRadius={4} style={{ marginLeft: 'auto' }} />
      </View>
    ))}
  </View>
);
```

**MapScreen Skeleton** — shows for ~800ms while map tiles load:
```js
export const MapSkeleton = () => (
  <View style={{ flex: 1 }}>
    <SkeletonBox width="100%" height="100%" borderRadius={0} />
    {/* Floating search bar overlay skeleton */}
    <View style={{ position: 'absolute', top: 60, left: 16, right: 16 }}>
      <SkeletonBox width="100%" height={48} borderRadius={24} />
    </View>
  </View>
);
```

**TripCard Skeleton** (used in lists):
```js
export const TripCardSkeleton = () => (
  <View style={{ gap: 8 }}>
    <SkeletonBox width="100%" height={160} borderRadius={16} />
    <SkeletonBox width="60%" height={18} borderRadius={6} />
    <SkeletonBox width="40%" height={14} borderRadius={4} />
  </View>
);
```

### 19.3 Hook — useSkeletonVisible

```js
// src/hooks/useSkeletonVisible.js
// Controls how long skeleton shows — min 600ms to avoid flash

import { useState, useEffect } from 'react';

export function useSkeletonVisible(isLoading: boolean, minDurationMs = 600) {
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [loadStartTime] = useState(Date.now());

  useEffect(() => {
    if (!isLoading) {
      const elapsed = Date.now() - loadStartTime;
      const remaining = Math.max(0, minDurationMs - elapsed);
      const timeout = setTimeout(() => setShowSkeleton(false), remaining);
      return () => clearTimeout(timeout);
    }
  }, [isLoading]);

  return showSkeleton;
}

// Usage in any screen:
// const showSkeleton = useSkeletonVisible(isLoading);
// if (showSkeleton) return <HomeScreenSkeleton />;
```

---

## SECTION 20 — TOAST NOTIFICATION SYSTEM

### 20.1 Setup

```bash
npm install react-native-toast-message
```

Add to `App.jsx` INSIDE the root view, after all providers:
```js
import Toast from 'react-native-toast-message';
// ... at the end of App return:
<Toast config={toastConfig} />
```

### 20.2 Custom Toast Config

```js
// src/utils/toastConfig.jsx
import React from 'react';
import { View, Text } from 'react-native';
import { BaseToast, ErrorToast } from 'react-native-toast-message';
import { colors } from '@theme/colors';

export const toastConfig = {
  success: (props: any) => (
    <BaseToast
      {...props}
      style={{
        borderLeftColor: colors.success,
        borderRadius: 12,
        backgroundColor: colors.surface,
        marginHorizontal: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 8,
      }}
      contentContainerStyle={{ paddingHorizontal: 16 }}
      text1Style={{ fontSize: 14, fontFamily: 'DMSans-SemiBold', color: colors.textPrimary }}
      text2Style={{ fontSize: 12, fontFamily: 'DMSans-Regular', color: colors.textSecondary }}
    />
  ),
  error: (props: any) => (
    <ErrorToast
      {...props}
      style={{
        borderLeftColor: colors.danger,
        borderRadius: 12,
        backgroundColor: colors.surface,
        marginHorizontal: 16,
      }}
      text1Style={{ fontSize: 14, fontFamily: 'DMSans-SemiBold', color: colors.textPrimary }}
      text2Style={{ fontSize: 12, fontFamily: 'DMSans-Regular', color: colors.textSecondary }}
    />
  ),
  // Custom "action completed" toast with undo button
  action: ({ props }: any) => (
    <View style={{
      backgroundColor: colors.textPrimary,
      borderRadius: 12,
      marginHorizontal: 16,
      padding: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      <Text style={{ color: '#fff', fontFamily: 'DMSans-Medium', fontSize: 14 }}>
        {props.message}
      </Text>
      {props.onUndo && (
        <Text
          onPress={props.onUndo}
          style={{ color: colors.primary, fontFamily: 'DMSans-SemiBold', fontSize: 14 }}
        >
          Undo
        </Text>
      )}
    </View>
  ),
};
```

### 20.3 Toast Helper

```js
// src/utils/toast.js
import Toast from 'react-native-toast-message';

export const showToast = {
  success: (title: string, message?: string) =>
    Toast.show({ type: 'success', text1: title, text2: message, visibilityTime: 3000 }),

  error: (title: string, message?: string) =>
    Toast.show({ type: 'error', text1: title, text2: message, visibilityTime: 4000 }),

  action: (message: string, onUndo?: () => void) =>
    Toast.show({ type: 'action', props: { message, onUndo }, visibilityTime: 4000 }),
};

// Usage examples throughout the app:
// showToast.success('Trip saved!', 'Your Paris itinerary is ready');
// showToast.error('No connection', 'Check your internet and try again');
// showToast.action('Stop removed', () => undoRemoveStop());
```

---

## SECTION 21 — EMPTY STATES (Per-Screen Designs)

Every empty state must have: an illustration (Lottie or Skia SVG), a headline, a subtext, and a CTA button.

```js
// src/components/common/EmptyState.jsx

interface EmptyStateProps {
  variant: 'no-trips' | 'no-journal' | 'no-expenses' |
           'offline' | 'search-empty' | 'camera-no-landmark' | 'no-weather';
  onAction?: () => void;
}

const EMPTY_STATE_DATA = {
  'no-trips': {
    lottie: require('@assets/animations/empty-travel.json'),
    headline: 'No trips yet',
    subtext: 'Start planning your first adventure. Where do you want to go?',
    ctaLabel: 'Plan a trip',
  },
  'no-journal': {
    lottie: require('@assets/animations/empty-journal.json'),
    headline: 'Your journal is empty',
    subtext: 'Start documenting your travels. Add photos, notes and memories.',
    ctaLabel: 'Add first entry',
  },
  'no-expenses': {
    lottie: require('@assets/animations/empty-wallet.json'),
    headline: 'No expenses logged',
    subtext: 'Track your spending to stay within budget.',
    ctaLabel: 'Add expense',
  },
  'offline': {
    lottie: require('@assets/animations/offline.json'),
    headline: "You're offline",
    subtext: 'Connect to the internet to load new data. Saved trips are still available.',
    ctaLabel: 'Retry',
  },
  'search-empty': {
    lottie: require('@assets/animations/empty-search.json'),
    headline: 'No results found',
    subtext: 'Try searching with a different city name or check the spelling.',
    ctaLabel: undefined,
  },
  'camera-no-landmark': {
    lottie: require('@assets/animations/camera-scan.json'),
    headline: 'No landmarks nearby',
    subtext: 'Walk closer to a point of interest. Works best within 150 metres.',
    ctaLabel: undefined,
  },
  'no-weather': {
    lottie: require('@assets/animations/empty-weather.json'),
    headline: 'Weather unavailable',
    subtext: "We couldn't load the forecast. Check your connection and try again.",
    ctaLabel: 'Retry',
  },
};

export const EmptyState: React.FC<EmptyStateProps> = ({ variant, onAction }) => {
  const data = EMPTY_STATE_DATA[variant];
  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}
    >
      <LottieView
        source={data.lottie}
        autoPlay loop
        style={{ width: 200, height: 200 }}
      />
      <Text style={[textStyles.h3, { textAlign: 'center', marginTop: 16 }]}>
        {data.headline}
      </Text>
      <Text style={[textStyles.body, {
        textAlign: 'center', marginTop: 8,
        color: colors.textSecondary, lineHeight: 22
      }]}>
        {data.subtext}
      </Text>
      {data.ctaLabel && onAction && (
        <Button
          label={data.ctaLabel}
          onPress={onAction}
          variant="primary"
          size="md"
          style={{ marginTop: 24 }}
        />
      )}
    </Animated.View>
  );
};
```

---

## SECTION 22 — ERROR STATES & ERROR BOUNDARY

### 22.1 Screen-Level Error State Component

```js
// src/components/common/ErrorState.jsx

interface ErrorStateProps {
  error: Error | string;
  onRetry?: () => void;
  fullScreen?: boolean;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  error, onRetry, fullScreen = false
}) => {
  const message = typeof error === 'string' ? error : error.message;

  const isNetworkError = message.toLowerCase().includes('network') ||
                         message.toLowerCase().includes('timeout');

  return (
    <View style={[
      { alignItems: 'center', justifyContent: 'center', padding: 24 },
      fullScreen && { flex: 1 }
    ]}>
      <View style={{
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: colors.dangerLight,
        alignItems: 'center', justifyContent: 'center',
        marginBottom: 16,
      }}>
        {/* Inline SVG warning icon */}
        <Text style={{ fontSize: 28 }}>⚠</Text>
      </View>
      <Text style={[textStyles.h4, { textAlign: 'center' }]}>
        {isNetworkError ? 'Connection Problem' : 'Something went wrong'}
      </Text>
      <Text style={[textStyles.bodySmall, {
        color: colors.textSecondary, textAlign: 'center',
        marginTop: 8, lineHeight: 20
      }]}>
        {isNetworkError
          ? 'Check your internet connection and try again.'
          : 'We hit an unexpected error. Your data is safe.'}
      </Text>
      {onRetry && (
        <Button
          label="Try again"
          onPress={onRetry}
          variant="secondary"
          size="sm"
          style={{ marginTop: 20 }}
        />
      )}
    </View>
  );
};
```

### 22.2 React Error Boundary

```js
// src/components/common/AppErrorBoundary.jsx
import React from 'react';

interface State { hasError: boolean; error: Error | null; }

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  State
> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Log to error reporting service here (e.g. Sentry)
    console.error('AppErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <ErrorState
          error={this.state.error!}
          onRetry={() => this.setState({ hasError: false, error: null })}
          fullScreen
        />
      );
    }
    return this.props.children;
  }
}

// Wrap every screen in RootNavigator:
// <AppErrorBoundary><ScreenComponent /></AppErrorBoundary>
```

---

## SECTION 23 — PULL-TO-REFRESH (All Screens)

Rule: Every screen with a list or live data must support pull-to-refresh.

```js
// src/hooks/usePullToRefresh.js

import { useState, useCallback } from 'react';

export function usePullToRefresh(refetchFn: () => Promise<void>) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetchFn();
    } finally {
      setRefreshing(false);
    }
  }, [refetchFn]);

  return { refreshing, onRefresh };
}

// Usage in HomeScreen:
// const { refreshing, onRefresh } = usePullToRefresh(async () => {
//   await refetchTrips();
//   await refetchWeather();
// });
//
// <FlashList
//   refreshControl={
//     <RefreshControl
//       refreshing={refreshing}
//       onRefresh={onRefresh}
//       tintColor={colors.primary}
//       colors={[colors.primary]}
//     />
//   }
// />
```

Screens that MUST have pull-to-refresh: Home, Itinerary, Map (POIs), Weather, Journal.

---

## SECTION 24 — HAPTIC FEEDBACK MAP

Every interaction must have the correct haptic type. This is the complete map:

```js
// src/utils/haptics.js
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

const options = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };

export const haptics = {
  // Light — selections, toggles, chip selects
  selection: () => ReactNativeHapticFeedback.trigger('selection', options),

  // Light impact — button presses, card taps
  light: () => ReactNativeHapticFeedback.trigger('impactLight', options),

  // Medium impact — marking stop as visited, adding expense, saving trip
  medium: () => ReactNativeHapticFeedback.trigger('impactMedium', options),

  // Heavy impact — delete actions, errors, drag drop release
  heavy: () => ReactNativeHapticFeedback.trigger('impactHeavy', options),

  // Success — trip generated, journal saved, itinerary saved
  success: () => ReactNativeHapticFeedback.trigger('notificationSuccess', options),

  // Warning — approaching budget limit (80%), skipping a stop
  warning: () => ReactNativeHapticFeedback.trigger('notificationWarning', options),

  // Error — API failure, validation error
  error: () => ReactNativeHapticFeedback.trigger('notificationError', options),
};

// HAPTIC MAP — where each type fires:
//
// haptics.selection()  → travel style chip select, tab switch, day selector tap,
//                        toggle switch, currency picker select
//
// haptics.light()      → any card tap, back navigation, photo thumbnail tap,
//                        weather day row tap, map marker tap
//
// haptics.medium()     → "Add expense" confirm, "Mark as visited" stop,
//                        drag-and-drop item pickup, date picker select
//
// haptics.heavy()      → drag-and-drop item drop/release, swipe-to-delete reveal
//
// haptics.success()    → trip saved, itinerary generated, journal entry saved,
//                        streak milestone, all stops visited for the day
//
// haptics.warning()    → budget reaches 80% of limit
//
// haptics.error()      → API call failed, form validation failed, no GPS signal
```

---

## SECTION 25 — SWIPE-TO-DELETE / SWIPE ACTIONS

Used on: Budget expense list, Journal entries, Itinerary stops (swipe left for actions).

```js
// src/components/common/SwipeableRow.jsx
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring,
  withTiming, runOnJS, interpolate, Extrapolate
} from 'react-native-reanimated';

interface SwipeableRowProps {
  children: React.ReactNode;
  onDelete?: () => void;
  onEdit?: () => void;
  deleteLabel?: string;
}

export const SwipeableRow: React.FC<SwipeableRowProps> = ({
  children, onDelete, onEdit, deleteLabel = 'Delete'
}) => {
  const translateX = useSharedValue(0);
  const ACTION_WIDTH = onEdit ? 144 : 80;

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((e) => {
      if (e.translationX < 0) {
        translateX.value = Math.max(e.translationX, -ACTION_WIDTH - 20);
      }
    })
    .onEnd((e) => {
      if (e.translationX < -(ACTION_WIDTH / 2)) {
        translateX.value = withSpring(-ACTION_WIDTH, { damping: 20, stiffness: 200 });
      } else {
        translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
      }
    });

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }]
  }));

  const actionsStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-ACTION_WIDTH, 0], [1, 0], Extrapolate.CLAMP),
    transform: [{ translateX: interpolate(translateX.value, [-ACTION_WIDTH, 0], [0, ACTION_WIDTH], Extrapolate.CLAMP) }]
  }));

  const handleDelete = () => {
    translateX.value = withTiming(-400, { duration: 200 }, () => {
      runOnJS(onDelete!)();
    });
    runOnJS(haptics.heavy)();
  };

  return (
    <View style={{ overflow: 'hidden' }}>
      {/* Action buttons revealed underneath */}
      <Animated.View style={[{
        position: 'absolute', right: 0, top: 0, bottom: 0,
        flexDirection: 'row', alignItems: 'center',
      }, actionsStyle]}>
        {onEdit && (
          <Pressable onPress={onEdit} style={{
            backgroundColor: colors.primary, width: 64,
            height: '100%', alignItems: 'center', justifyContent: 'center'
          }}>
            <Text style={{ color: '#fff', fontSize: 12, fontFamily: 'DMSans-Medium' }}>Edit</Text>
          </Pressable>
        )}
        {onDelete && (
          <Pressable onPress={handleDelete} style={{
            backgroundColor: colors.danger, width: 80,
            height: '100%', alignItems: 'center', justifyContent: 'center'
          }}>
            <Text style={{ color: '#fff', fontSize: 12, fontFamily: 'DMSans-Medium' }}>{deleteLabel}</Text>
          </Pressable>
        )}
      </Animated.View>

      {/* Main row content */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={rowStyle}>
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
};
```

---

## SECTION 26 — KEYBOARD AVOIDING BEHAVIOR

Every screen with a form input MUST handle keyboard correctly.

```js
// Rule: Use KeyboardAvoidingView on ALL form screens

import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

// Wrapper for any screen with inputs:
export const KeyboardAwareScreen: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <KeyboardAvoidingView
    style={{ flex: 1 }}
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
  >
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  </KeyboardAvoidingView>
);

// Screens that MUST use this wrapper:
// TripBuilderScreen, JournalEntryScreen, BudgetAddExpenseSheet,
// SettingsScreen (name field), StopDetailScreen (notes field)
```

---

## SECTION 27 — DEBOUNCED SEARCH

Used in: Trip Builder destination search, Map search bar, Journal search.

```js
// src/hooks/useDebounce.js
import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delayMs: number = 400): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}

// src/hooks/useDestinationSearch.js
import { useEffect, useState } from 'react';
import { useDebounce } from './useDebounce';
import { geocodeDestination } from '@api/nominatim';

export function useDestinationSearch(query: string) {
  const debouncedQuery = useDebounce(query, 400);

  const [data, setData] = useState<Awaited<ReturnType<typeof geocodeDestination>> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (debouncedQuery.length < 3) {
        setData(null);
        setError(null);
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const res = await geocodeDestination(debouncedQuery);
        if (!cancelled) setData(res);
      } catch (e: any) {
        if (!cancelled) setError(e instanceof Error ? e : new Error(String(e)));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  return { data, isLoading, error };
}
```

### Autocomplete Dropdown UI

```js
// src/components/common/SearchAutocomplete.jsx
// Appears below the search input as a floating list
// Max 5 results shown
// Each row: flag emoji + city name + country
// Tap row: fills input, dismisses keyboard, fires onSelect callback
// Shows SkeletonBox rows (3x) while loading
// Shows "No results" EmptyState if query returns nothing
```

---

## SECTION 28 — SHARE FUNCTIONALITY

### 28.1 Share Trip Plan as Image

```js
// src/utils/shareTrip.js
import { captureRef } from 'react-native-view-shot';
import Share from 'react-native-share';

export async function shareTripPlan(viewRef: React.RefObject<View>, trip: Trip) {
  try {
    const uri = await captureRef(viewRef, {
      format: 'png',
      quality: 0.9,
    });

    await Share.open({
      title: `My ${trip.destination} Itinerary`,
      message: `Check out my ${trip.destination} trip plan built with Roamio! 🌍`,
      url: `file://${uri}`,
      type: 'image/png',
    });
  } catch (error) {
    if (error !== 'User did not share') {
      showToast.error('Share failed', 'Could not create the share image');
    }
  }
}
```

Add to packages:
- `react-native-view-shot` — captures a component as image
- `react-native-share` — native share sheet

### 28.2 Share Journal Entry

```js
export async function shareJournalEntry(entry: JournalEntry) {
  await Share.open({
    title: `Day ${entry.dayNumber} in ${entry.destination}`,
    message: `${entry.aiSummary}\n\n— via Roamio`,
    url: entry.photos[0]?.uri,
    type: entry.photos[0] ? 'image/jpeg' : 'text/plain',
  });
}
```

---

## SECTION 29 — IMAGE ZOOM (Pinch-to-Zoom)

Used in: Journal photo viewer, Place detail images, Camera guide.

```js
// src/components/common/ZoomableImage.jsx
// Built with Gesture Handler + Reanimated (no external library needed)

import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withSpring, withTiming
} from 'react-native-reanimated';

export const ZoomableImage: React.FC<{ uri: string; style?: object }> = ({ uri, style }) => {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.min(Math.max(savedScale.value * e.scale, 1), 4);
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      if (scale.value < 1.1) {
        scale.value = withSpring(1);
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        savedScale.value = 1;
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
      }
    });

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (scale.value > 1) {
        translateX.value = savedTranslateX.value + e.translationX;
        translateY.value = savedTranslateY.value + e.translationY;
      }
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > 1) {
        scale.value = withSpring(1);
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        savedScale.value = 1;
      } else {
        scale.value = withSpring(2.5);
        savedScale.value = 2.5;
      }
    });

  const composed = Gesture.Simultaneous(pinchGesture, panGesture, doubleTapGesture);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  return (
    <GestureDetector gesture={composed}>
      <Animated.Image
        source={{ uri }}
        style={[style, animatedStyle]}
        resizeMode="contain"
      />
    </GestureDetector>
  );
};
```

---

## SECTION 30 — ANIMATED NUMBER COUNTER

Used in: Budget screen (spent amount), Trip stats (stops visited / total).

```js
// src/components/common/AnimatedNumber.jsx

import Animated, {
  useSharedValue, useAnimatedProps, withTiming, Easing
} from 'react-native-reanimated';
import { TextInput } from 'react-native';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

interface AnimatedNumberProps {
  value: number;
  prefix?: string;       // e.g. "₹" or "$"
  suffix?: string;       // e.g. " nights"
  duration?: number;
  style?: object;
  formatFn?: (n: number) => string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value, prefix = '', suffix = '', duration = 800,
  style, formatFn = (n) => Math.round(n).toLocaleString()
}) => {
  const animatedValue = useSharedValue(0);

  React.useEffect(() => {
    animatedValue.value = withTiming(value, {
      duration,
      easing: Easing.out(Easing.cubic)
    });
  }, [value]);

  const animatedProps = useAnimatedProps(() => ({
    text: `${prefix}${formatFn(animatedValue.value)}${suffix}`,
    defaultValue: `${prefix}${formatFn(animatedValue.value)}${suffix}`,
  }));

  return (
    <AnimatedTextInput
      animatedProps={animatedProps}
      editable={false}
      style={[style]}
      underlineColorAndroid="transparent"
    />
  );
};
```

---

## SECTION 31 — COLLAPSIBLE SECTIONS

Used in: Itinerary day sections, Settings grouped sections, Packing list.

```js
// src/components/common/CollapsibleSection.jsx

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  badgeCount?: number;
}

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title, subtitle, children, defaultExpanded = true, badgeCount
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const rotation = useSharedValue(defaultExpanded ? 1 : 0);
  const contentHeight = useSharedValue(0);
  const [measuredHeight, setMeasuredHeight] = useState(0);

  const toggle = () => {
    const newValue = !expanded;
    setExpanded(newValue);
    rotation.value = withSpring(newValue ? 1 : 0, { damping: 15, stiffness: 200 });
    contentHeight.value = withTiming(newValue ? measuredHeight : 0, { duration: 280 });
    haptics.selection();
  };

  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value * 180}deg` }]
  }));

  const containerStyle = useAnimatedStyle(() => ({
    height: contentHeight.value,
    overflow: 'hidden',
  }));

  return (
    <View>
      <Pressable onPress={toggle} style={{
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: 12, paddingHorizontal: 16,
      }}>
        <View style={{ flex: 1 }}>
          <Text style={textStyles.h4}>{title}</Text>
          {subtitle && <Text style={[textStyles.bodySmall, { color: colors.textSecondary }]}>{subtitle}</Text>}
        </View>
        {badgeCount !== undefined && badgeCount > 0 && (
          <View style={{
            backgroundColor: colors.primary, borderRadius: 10,
            paddingHorizontal: 7, paddingVertical: 2, marginRight: 8,
          }}>
            <Text style={{ color: '#fff', fontSize: 11, fontFamily: 'DMSans-SemiBold' }}>
              {badgeCount}
            </Text>
          </View>
        )}
        <Animated.View style={arrowStyle}>
          {/* chevron-down icon */}
          <ChevronDownIcon size={18} color={colors.textSecondary} />
        </Animated.View>
      </Pressable>

      <Animated.View style={containerStyle}>
        <View onLayout={(e) => setMeasuredHeight(e.nativeEvent.layout.height)}>
          {children}
        </View>
      </Animated.View>
    </View>
  );
};
```

---

## SECTION 32 — CONFIRMATION DIALOGS & ACTION SHEETS

```js
// src/utils/dialogs.js
import { Alert, ActionSheetIOS, Platform } from 'react-native';

// Destructive confirm (delete trip, remove expense)
export function confirmDestructive(
  title: string,
  message: string,
  destructiveLabel: string,
  onConfirm: () => void
) {
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: ['Cancel', destructiveLabel],
        destructiveButtonIndex: 1,
        cancelButtonIndex: 0,
        title,
        message,
      },
      (index) => { if (index === 1) { haptics.heavy(); onConfirm(); } }
    );
  } else {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      { text: destructiveLabel, style: 'destructive', onPress: () => { haptics.heavy(); onConfirm(); } }
    ]);
  }
}

// Stop options (itinerary stop long press)
export function showStopOptions(
  onEdit: () => void,
  onSkip: () => void,
  onSwap: () => void,
  onDelete: () => void,
) {
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: ['Cancel', 'Edit note', 'Skip this stop', 'Swap with AI suggestion', 'Remove stop'],
        destructiveButtonIndex: 4,
        cancelButtonIndex: 0,
      },
      (index) => {
        if (index === 1) onEdit();
        if (index === 2) onSkip();
        if (index === 3) onSwap();
        if (index === 4) onDelete();
      }
    );
  } else {
    // Use a custom bottom sheet with options on Android
    // (ActionSheetIOS is iOS-only)
  }
}
```

---

## SECTION 33 — BLURHASH PLACEHOLDERS

Every image must show a blurred color preview while loading. Never show a grey box.

```js
// Package needed: install @breeffy/react-native-blurhash
// npm install @breeffy/react-native-blurhash

// src/components/common/BlurHashImage.jsx
import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Blurhash } from '@breeffy/react-native-blurhash';
import Animated, { useSharedValue, withTiming, useAnimatedStyle } from 'react-native-reanimated';

interface BlurHashImageProps {
  uri: string;
  blurhash?: string;      // Pre-computed blurhash string from API
  fallbackColor?: string; // If no blurhash, show this color
  style?: object;
  priority?: 'low' | 'normal' | 'high';
}

export const BlurHashImage: React.FC<BlurHashImageProps> = ({
  uri, blurhash, fallbackColor = '#E0E0E0', style, priority = 'normal'
}) => {
  const [loaded, setLoaded] = useState(false);
  const imageOpacity = useSharedValue(0);

  const imageStyle = useAnimatedStyle(() => ({
    opacity: imageOpacity.value
  }));

  const onLoad = () => {
    setLoaded(true);
    imageOpacity.value = withTiming(1, { duration: 300 });
  };

  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      {/* Placeholder layer */}
      {!loaded && (
        blurhash
          ? <Blurhash blurhash={blurhash} style={StyleSheet.absoluteFill} />
          : <View style={[StyleSheet.absoluteFill, { backgroundColor: fallbackColor }]} />
      )}
      {/* Actual image */}
      <Animated.View style={[StyleSheet.absoluteFill, imageStyle]}>
        <FastImage
          source={{ uri, priority: FastImage.priority[priority] }}
          style={StyleSheet.absoluteFill}
          onLoad={onLoad}
          resizeMode={FastImage.resizeMode.cover}
        />
      </Animated.View>
    </View>
  );
};

// Default blurhash strings for destination categories
// (use when API doesn't return one):
export const BLURHASH_DEFAULTS = {
  beach: 'LGF5]+Yk^6#M@-5c,1J5@[or[Q6.',
  city: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4',
  mountain: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj',
  nature: 'LKO2?U%2Tw=w]~RBVZRi};RPxuwH',
};
```

---

## SECTION 34 — TAB BAR BADGES

```js
// In MainTabNavigator.jsx, add badge support:

// In Redux — derive from current active trip:
const unsavedJournalCount = useAppSelector(state => {
  const activeId = state.trips.activeTripId;
  const trip = state.trips.trips.find(t => t.id === activeId) ?? null;
  const stops = trip?.itinerary?.flatMap(d => d.stops ?? []) ?? [];

  // If you later add `journalEntryId` to stops, filter by it here.
  return stops.filter(s => s.isVisited).length;
});

// In tab navigator options:
tabBarBadge: unsavedJournalCount > 0 ? unsavedJournalCount : undefined,

// Custom badge styling in custom tab bar:
{badge !== undefined && (
  <Animated.View
    entering={ZoomIn.springify()}
    exiting={ZoomOut.springify()}
    style={{
      position: 'absolute', top: -4, right: -4,
      minWidth: 16, height: 16, borderRadius: 8,
      backgroundColor: colors.accent,
      alignItems: 'center', justifyContent: 'center',
      paddingHorizontal: 4,
      borderWidth: 1.5, borderColor: colors.surface,
    }}
  >
    <Text style={{ color: '#fff', fontSize: 9, fontFamily: 'DMSans-SemiBold' }}>
      {badge > 9 ? '9+' : badge}
    </Text>
  </Animated.View>
)}
```

---

## SECTION 35 — NATIVE SPLASH SCREEN

```js
// 1. Install: npm install react-native-splash-screen
// 2. Configure native files per docs (MainActivity.java / AppDelegate.mm)
// 3. Create a Lottie animated splash that plays for 1.5 seconds

// In App.jsx:
import SplashScreen from 'react-native-splash-screen';
import LottieView from 'lottie-react-native';

// App shows a custom Lottie splash OVER the native splash
// Native splash: simple logo on brand background (set in native files)
// JS splash: Lottie animation plays, then fades out

const AppSplash: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  return (
    <View style={{ flex: 1, backgroundColor: '#1A6BFF', alignItems: 'center', justifyContent: 'center' }}>
      <LottieView
        source={require('@assets/animations/splash-logo.json')}
        autoPlay
        loop={false}
        style={{ width: 200, height: 200 }}
        onAnimationFinish={onFinish}
      />
    </View>
  );
};

// In App.jsx root:
const [splashVisible, setSplashVisible] = useState(true);

useEffect(() => {
  SplashScreen.hide();  // hide native splash immediately
}, []);

if (splashVisible) {
  return <AppSplash onFinish={() => setSplashVisible(false)} />;
}
```

---

## SECTION 36 — PROGRESS BAR (Top of Screen)

Used during: AI trip generation, image uploads, API loading states that take > 2 seconds.

```js
// src/components/common/TopProgressBar.jsx

import Animated, {
  useSharedValue, withTiming, withRepeat,
  useAnimatedStyle, Easing
} from 'react-native-reanimated';

interface TopProgressBarProps {
  visible: boolean;
  progress?: number;    // 0-1. If undefined, shows indeterminate
}

export const TopProgressBar: React.FC<TopProgressBarProps> = ({ visible, progress }) => {
  const width = useSharedValue(0);
  const indeterminateX = useSharedValue(-0.4);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, { duration: 200 });

    if (visible && progress === undefined) {
      // Indeterminate — sliding animation
      indeterminateX.value = withRepeat(
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        -1, false
      );
    }

    if (progress !== undefined) {
      width.value = withTiming(progress, { duration: 300 });
    }
  }, [visible, progress]);

  const barStyle = useAnimatedStyle(() => ({
    width: progress !== undefined
      ? `${width.value * 100}%`
      : '40%',
    transform: progress === undefined
      ? [{ translateX: `${indeterminateX.value * 250}%` }]
      : [],
  }));

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value
  }));

  return (
    <Animated.View style={[{
      position: 'absolute', top: 0, left: 0, right: 0,
      height: 3, backgroundColor: 'transparent', zIndex: 999,
    }, containerStyle]}>
      <Animated.View style={[{
        height: 3,
        backgroundColor: colors.primary,
        borderRadius: 2,
      }, barStyle]} />
    </Animated.View>
  );
};
```

---

## SECTION 37 — ACCESSIBILITY

All interactive elements must be accessible.

```js
// Rules for every component:

// 1. Minimum touch target: 44x44pt (Apple HIG / Material spec)
// Wrap small icons in a 44x44 Pressable if the icon itself is smaller

// 2. accessibilityLabel on all Pressable/TouchableOpacity:
<Pressable
  accessibilityLabel="Mark stop as visited"
  accessibilityRole="button"
  accessibilityState={{ checked: stop.isVisited }}
>

// 3. accessibilityHint for non-obvious actions:
<Pressable accessibilityHint="Double tap to open itinerary details">

// 4. Images need descriptions:
<FastImage accessibilityLabel={`Photo of ${destination}`} />

// 5. Loading states communicate to screen readers:
<View accessibilityLiveRegion="polite" accessibilityLabel="Loading trips...">
  <HomeScreenSkeleton />
</View>

// 6. Error states:
<View accessibilityRole="alert">
  <ErrorState error={error} />
</View>

// 7. Dynamic text sizes — never use fixed font sizes in user-facing text
// Use textStyles from typography.js which respects system font scale
// Add: allowFontScaling={true} (default) — never set to false on body text
```

---

## SECTION 38 — DARK MODE HOOK + THEME CONTEXT

```js
// src/theme/useColors.js
import { useColorScheme } from 'react-native';
import { colors } from './colors';

export function useColors() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return {
    isDark,
    background: isDark ? colors.dark.background : colors.background,
    surface: isDark ? colors.dark.surface : colors.surface,
    surfaceElevated: isDark ? colors.dark.surfaceElevated : colors.surfaceElevated,
    border: isDark ? colors.dark.border : colors.border,
    borderStrong: isDark ? colors.dark.borderStrong : colors.borderStrong,
    textPrimary: isDark ? colors.dark.textPrimary : colors.textPrimary,
    textSecondary: isDark ? colors.dark.textSecondary : colors.textSecondary,
    textTertiary: isDark ? colors.dark.textTertiary : colors.textTertiary,
    // Brand colors stay the same in both modes:
    primary: colors.primary,
    primaryLight: isDark ? 'rgba(26, 107, 255, 0.15)' : colors.primaryLight,
    accent: colors.accent,
    success: colors.success,
    warning: colors.warning,
    danger: colors.danger,
    successLight: isDark ? 'rgba(0, 182, 122, 0.15)' : colors.successLight,
    warningLight: isDark ? 'rgba(245, 158, 11, 0.15)' : colors.warningLight,
    dangerLight: isDark ? 'rgba(239, 68, 68, 0.15)' : colors.dangerLight,
  };
}

// Usage in any component:
// const colors = useColors();
// style={{ backgroundColor: colors.surface }}
```

---

## SECTION 39 — SHARED ELEMENT HERO TRANSITIONS

Between TripCard (Home) → ItineraryScreen, and PlaceThumbnail → PlaceDetailSheet.

```js
// Using react-native-shared-element + react-navigation-shared-element

// npm install react-native-shared-element react-navigation-shared-element

// On TripCard:
import { SharedElement } from 'react-navigation-shared-element';

<SharedElement id={`trip.${trip.id}.cover`}>
  <BlurHashImage uri={trip.coverImageUrl} style={styles.coverImage} />
</SharedElement>
<SharedElement id={`trip.${trip.id}.title`}>
  <Text style={textStyles.h2}>{trip.destination}</Text>
</SharedElement>

// On ItineraryScreen:
<SharedElement id={`trip.${trip.id}.cover`}>
  <BlurHashImage uri={trip.coverImageUrl} style={styles.heroCover} />
</SharedElement>
<SharedElement id={`trip.${trip.id}.title`}>
  <Text style={textStyles.h1}>{trip.destination}</Text>
</SharedElement>

// In HomeStack navigator — add sharedElements config:
ItineraryScreen.sharedElements = (route) => [
  { id: `trip.${route.params.tripId}.cover`, animation: 'move', resize: 'clip' },
  { id: `trip.${route.params.tripId}.title`, animation: 'fade' },
];
```

---

## SECTION 40 — UPDATED PACKAGE.JSON ADDITIONS

Add these to the existing packages list from Section 3:

```json
{
  "dependencies": {
    "react-native-view-shot": "^4.0.0",
    "react-native-share": "^10.0.0",
    "@breeffy/react-native-blurhash": "^0.2.0",
    "react-native-splash-screen": "^3.3.0",
    "react-navigation-shared-element": "^3.2.0",
    "react-native-shared-element": "^0.8.4",
    "react-native-toast-message": "^2.2.0"
  }
}
```

---

## SECTION 41 — COMPLETE MODERN FEATURES CHECKLIST

Every single one of these must be implemented in the final app:

### Loading States
- [ ] Skia shimmer skeleton — HomeScreen
- [ ] Skia shimmer skeleton — ItineraryScreen
- [ ] Skia shimmer skeleton — WeatherScreen
- [ ] Skia shimmer skeleton — MapScreen (brief, before tiles load)
- [ ] Skia shimmer skeleton — TripCard component (used in lists)
- [ ] Lottie loading animation — AIGeneratingScreen
- [ ] Top progress bar — AI generation flow
- [ ] `useSkeletonVisible` hook — min 600ms to prevent flash

### Feedback & Response
- [ ] Toast: success variant (green left border)
- [ ] Toast: error variant (red left border)
- [ ] Toast: action variant (dark pill with Undo)
- [ ] Haptics: full map from Section 24 implemented
- [ ] Pull-to-refresh: Home, Itinerary, Weather, Map, Journal
- [ ] Swipe-to-delete: Budget expenses, Journal entries
- [ ] Confirmation dialogs: Delete trip, Remove stop, Clear data
- [ ] Action sheets: Stop options (edit/skip/swap/remove)

### Empty & Error States
- [ ] EmptyState: no-trips (HomeScreen)
- [ ] EmptyState: no-journal (JournalScreen)
- [ ] EmptyState: no-expenses (BudgetScreen)
- [ ] EmptyState: offline (any screen when disconnected)
- [ ] EmptyState: search-empty (destination search)
- [ ] EmptyState: camera-no-landmark (CameraGuide)
- [ ] ErrorState component with retry button
- [ ] AppErrorBoundary wrapping all screens

### Images
- [ ] BlurHashImage component used everywhere (no plain FastImage)
- [ ] Fallback color on all images
- [ ] ZoomableImage — journal photos, place detail
- [ ] Image fade-in transition on load (300ms)

### Interactions
- [ ] Keyboard avoiding — all form screens
- [ ] Debounced search — destination input (400ms)
- [ ] Autocomplete dropdown — max 5 results + skeleton
- [ ] Collapsible sections — itinerary days, settings groups
- [ ] AnimatedNumber — budget amounts, trip stats
- [ ] Share trip plan as image
- [ ] Share journal entry

### Navigation & Polish
- [ ] Native splash screen → Lottie animated splash
- [ ] Shared element transitions (Home → Itinerary)
- [ ] Tab bar badges (journal entries count)
- [ ] Deep links: roamio://trip/:id
- [ ] Dark mode: all 12 screens fully correct

### Accessibility
- [ ] All Pressables: accessibilityLabel + accessibilityRole
- [ ] Min 44pt touch targets everywhere
- [ ] Images: accessibilityLabel
- [ ] Loading states: accessibilityLiveRegion
- [ ] Error states: accessibilityRole="alert"
- [ ] allowFontScaling on all body text

---

*End of Roamio Addendum v1.0 — 20 Missing Features Added*
*Combined with main spec: Total sections = 41 | Zero gaps remaining*
