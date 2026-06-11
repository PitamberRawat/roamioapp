## Roamio progress tracker

Last updated: 2026-05-04

This file tracks what’s **implemented in the codebase** vs what’s **still pending** from `ROAMIO_FINAL_COMPLETE_v3.md` / `roamio_FINAL_COMPLETE.md`.

---

## Implemented (working / in place)

- **App shell**
  - `App.jsx` providers: Gesture Handler root, SafeArea, Redux, PersistGate, BottomSheet, NavigationContainer
  - UX polish at boot: `PersistGate` shows a **full-screen skeleton** (`AppBootSkeleton`) until Redux rehydration completes
  - Global safety + feedback: `AppErrorBoundary` + `ToastProvider` are wired at the root
  - New Architecture: RN `0.84.1` project compiles/runs on device

- **Theme foundation**
  - `src/theme/`: `colors.js`, `spacing.js`, `typography.js`, `shadows.js`
  - `src/theme/useColors.js`: returns theme-aware palette with `isDark` + `scheme` for robust dark/light behavior
  - Text tokens tuned for readability on glass backgrounds: `textSecondary` / `textTertiary` updated in `src/theme/colors.js`

- **Navigation**
  - Onboarding flow removed from app start: `RootNavigator` now always renders `MainTabNavigator`
  - `OnboardingNavigator` still exists (code retained) but is not used by `RootNavigator`
  - `MainTabNavigator` with custom tab bar
  - `CustomTabBar` (blur pill, animated indicator, camera bump)
  - Dialogs: custom confirm/alert modal (`DialogProvider`), replacing native `Alert.alert` for app confirms
  - `HomeStackParamList`: `TripBuilder` supports optional `prefillDestination`, `prefillSubtitle`, `editTripId`; `AIGenerating` supports optional `existingTripId` for edit-regenerate; **`Weather`** with `destination`, optional `lat` / `lng`, optional `tripId` (for coordinate fallback from first itinerary stop); **`Budget`** with `tripId`
  - After **Open itinerary** from `AIGeneratingScreen`, Home stack **resets** to `[Home, Itinerary]` so **Back** returns to Home (not Trip Builder)

- **State management (Redux Toolkit + persistence)**
  - `src/store/store.js` + `redux-persist` using **SQLite** (`src/store/sqlitePersistStorage.js` + `src/utils/sqliteKV.js`)
  - App-level cache storage (`src/utils/storage.js`) also uses SQLite KV for persistence (with a small in-memory read cache)
  - Slices: `userSlice`, `tripSlice`, `budgetSlice`, **`currencySlice`** — `tripSlice` includes `updateTrip`, `deleteTrip`, `reorderStops`, etc.
  - Legacy **Zustand** `useAppStore` file removed (unused; app state is Redux-only)

- **AI itinerary (v3 tiered)** — Section 44 #1 largely done
  - `src/api/ai/aiItinerary.js`: Ollama (optional) → Groq → OpenRouter → OSM fallback; **stricter prompt** tied to Trip Builder fields
  - Provider success / fallback **console logs**
  - Coordinates: AI stop GPS is **sanitized** (swap detection + snap-to-destination when wildly off) so Map stops don’t end up in oceans
  - **OSM resilience**: Overpass retried with smaller radii; on persistent failure, **synthetic POIs** so generation does not hard-fail
  - `src/utils/freeItinerary.js`: OSM-built itinerary **up to 14 days** (aligned with AI cap)
  - `src/api/ai/groq.js`: **one retry** after ~2.6s on HTTP **429** (rate limit)
  - `AIGeneratingScreen`: **single-flight** generation (stable `tripInput` signature + stale-run guard) to avoid duplicate parallel AI/OSM calls on edit/regenerate
  - `AIGeneratingScreen` UI polish: full-screen hero background (blur tint), animated compass badge, and rotating “streaming facts” copy (no Lottie yet)
  - **Wikipedia enrichment (new)**:
    - `src/api/wikipedia.js`: Wikipedia REST summary + MediaWiki `pageimages` fallback; MMKV cache; avoids SVG images
    - `generateItineraryV3`: best-effort Wikipedia enrichment for top stops (adds `stop.imageUrl`, `stop.wikipedia`, and appends “About: …” extract to `stop.description`)

- **Trip Builder + generate flow**
  - `TripBuilderScreen`: destination, **calendar** (`react-native-date-picker`), dates shown as **dd-mm-yyyy**, travel styles, group type/size, budget tier/amount/currency; **validation**; **FX hint** under budget when trip currency ≠ `user.defaultCurrency` (Frankfurter / ECB rates)
  - Destination input: **Nominatim autocomplete** dropdown with debounce + tap-to-select, **clear (X)** button, and max-height scrollable suggestions list
    - Android fix: nested scrolling enabled on suggestions list so it scrolls inside the page scroll
  - Keyboard: **`keyboardDismissMode="none"`** (scroll does not dismiss keyboard); `KeyboardAvoidingView` + bottom padding for **tab bar / safe area** (no `keyboardHeight` state)
  - `AIGeneratingScreen`: new trip → `addTrip`; edit → `updateTrip` when `existingTripId` is passed
  - Env: API keys in **`.env`**; `src/env.d.js` is **types only**

- **Home + trips**
  - `HomeScreen`: trip list, demo trip, navigate to Trip Builder / Itinerary
  - Home now uses reusable cinematic background wrapper (`BackgroundScreen`) with default `src/images/bg1.jpg`
  - `TripCard`: **swipe actions** (right = edit, left = delete) using shared `SwipeActionsRow`; delete confirms use `DialogProvider`
  - `TripCard` supports `variant="glass"` for background-heavy screens (semi-transparent + low-opacity border while preserving swipe behavior)
  - Swipe UX: **only one swipe row open at a time** (opening a new swipe row auto-closes the previous one) via `src/components/common/SwipeActionsRow.jsx`
  - Edit: `TripBuilder` with `editTripId` — prefills trip, **Save and regenerate** updates same trip

- **Itinerary**
  - `ItineraryScreen`: day headers, stop cards, visited toggle, **header wallet → Budget** + **cloud → Weather**; **estimated stop cost** in trip currency with **≈ home** when rates exist (`useCurrency` + `trip.budgetCurrency`)
  - Itinerary now uses reusable cinematic background wrapper with default `src/images/bg1.jpg`
  - Stop cards: optional **thumbnail** (from Wikipedia `stop.imageUrl`) with headers to avoid Wikimedia 403
  - Reordering (new):
    - Reorder **days** (up/down) + recompute `dayNumber` and `day.date` sequence from `Trip.startDate`
    - Reorder **stops within a day** (up/down) and renumber `stop.order`
  - Itinerary loading polish: skeleton placeholders for day + stop cards; skeleton now fills the full screen (bottom safe area included)
  - `StopDetailScreen`: notes (`updateStopNote`) + visited toggle + **est. cost** line with home conversion
    - Scrollable layout for long content + keyboard behavior: scroll does not dismiss; tap outside notes dismisses
    - Optional **hero image** (from Wikipedia `stop.imageUrl`) with headers to avoid Wikimedia 403

- **Weather (Open-Meteo)** — Section 44 #2 in place
  - `src/types/weather.js`: forecast + current, optional **air quality** snapshot
  - `src/api/openMeteo.js`: 14-day + current; WMO codes → conditions; activity score; **quick packing ideas** filtered from full **14-day outlook** (temps, precip, UV, wind) plus UI hint on `WeatherScreen`
  - `src/api/openMeteoAir.js`: European AQI + PM labels (best-effort alongside forecast)
  - `WeatherScreen`: resolve coordinates (explicit lat/lng → else first stop for `tripId` → else **Nominatim**); parallel weather + AQI; pull-to-refresh; hero, details, AQI card, 14-day list, packing chips
  - Loading polish: skeleton UI for initial forecast fetch; skeleton now fills the full screen (bottom safe area included)
  - `HomeScreen`: **Weather** secondary button when at least one trip exists (active trip or first in list)

- **Currency (Frankfurter) + Budget v1** — Section 44 next slice landed
  - `src/types/currency.js`, `src/api/frankfurter.js`: **ECB** rates from `api.frankfurter.app`, `convertCurrency`, `formatCurrencyAmount`
  - `currencySlice` + **`fetchExchangeRatesThunk`**: in-memory Redux + **6h MMKV** cache per base (`user.defaultCurrency` as home base)
  - `src/hooks/useCurrency.js`: auto-refresh stale rates, `convert` / `formatMoney` / `refresh` (imported with **relative** paths so Metro resolves reliably)
  - `BudgetScreen`: spent vs trip budget in **home currency**, per-expense **≈ home**, Frankfurter **footer** + pull-to-refresh; **lazy** on `HomeStackNavigator`
  - `CurrencyConverterCard`: user-selectable **from/to** currency pair + amount (uses Frankfurter with “from” as base; does not overwrite Redux home rates)
  - Budget v2 (starter): **FAB + bottom sheet** to add expenses (`AddExpenseSheet` → `budgetSlice.addItem`)
  - Budget v2: expense **edit + delete** + cents display (sub-$1 shows `$0.xx`), and sheet input flicker mitigation
  - Budget v2: **home ↔ trip currency toggle** + daily **burn rate** (avg spend/day vs budget/day, “on track / over / under”)
  - Budget v2: Skia **donut gauge** (`BudgetDonut`) in the Budget hero
  - Budget v2: **over-budget UX** — donut + “% of trip budget” use **true** spend/budget (can exceed **100%**); full ring + **red** styling when over; **banner** (“Over budget by …”) respects Home/Trip display mode; burn line can append **total overage** (home or trip currency when relevant)
  - Budget v2: **swipe-to-delete** expense rows (`BudgetExpenseSwipeRow`, RNGH `Swipeable`); Budget list `ScrollView` from **gesture-handler** for scroll + swipe coordination
  - Trip enrichment: best-effort **RestCountries** (country + cca2) + **Unsplash** cover image fetched during generation and saved onto `Trip` (`country`, `countryCode`, `coverImageUrl`)
    - Cover robustness: Unsplash query normalizes long autocomplete destination strings (strip postal codes, prefer `city + country`, fallback to city-only)
  - Timezone: use **Open-Meteo** forecast response `timezone` (IANA) → store on `Trip.timeZone` and compute local time client-side via `toLocaleString({ timeZone })` (no TimeZoneDB)

- **Other UI**
  - Reusable background system: `src/components/layout/BackgroundScreen.jsx` (safe-area aware, `cover`, subtle dark overlay)
  - Reusable glass surface: `src/components/common/GlassCard.jsx` (semi-transparent card tint, low-opacity border, optional iOS blur)
  - Performance guard: blur is scoped to card surfaces only (no full-screen blur overlays), minimizing lag risk on long lists
  - `MapScreen`: **real map** via **MapLibre + OpenStreetMap tiles** + markers from active trip itinerary stops + recenter + basic polyline route + Nominatim place search (fly-to)
    - Accuracy: last-mile coordinate validation + lat/lng swap detection before plotting points/lines
    - UX: stop tap selects + camera fly-to; bottom sheet now shows a **day-grouped stop list** (scrollable)
    - Actions: bottom sheet buttons wired (`View itinerary`, `Open stop`, `Go to Home`)
    - Layers: FAB popover toggles route line and stop dots
    - Bottom sheet snaps include `75%` max height
    - Map search polish: skeleton rows while suggestions are loading + scrollable suggestions list
  - Base components: `Screen`, `Button`, `Card` (`style` accepts **StyleProp** arrays), `EmptyState`, `TripCard`
  - `SettingsScreen`: **home currency picker** (updates `user.defaultCurrency`), preferences (temperature unit + notifications), and data actions (reset prefs / clear FX cache)
  - Toasts: added across key actions (trip create/update, trip delete, notes save, expenses add/edit/delete, journal save/delete/summary regen, settings cache clear/reset) with opaque surface + high elevation so underlying content never bleeds through
  - Journal screens now use reusable background system:
    - `JournalScreen` default `src/images/bg2.jpg`
    - `JournalEntryScreen` default `src/images/bg2.jpg`
  - **Android build (Gradle 8/9+) fix**: `react-native-sqlite-storage` had `jcenter()` in `platforms/android/build.gradle`. Patched to `mavenCentral()` and made persistent via `patch-package` (see `patches/` + `postinstall` script).

---

## In progress / needs verification on device

- **Icons (Android)**
  - Previously flagged; **now verified working** (Feather icons visible across tabs/actions)

- **Cloud AI (operational)**
  - **Groq 429**: mitigated with one automatic retry; still possible under heavy use
  - **OpenRouter 404**: verify model slug / account if using that tier

---

## Missing (highest priority next)

Aligned with **Section 44** in `ROAMIO_FINAL_COMPLETE_v3.md` (AI, Weather, Currency + Budget, enrichment + core polish in place):

1. **Section 41 polish completion** — BlurHash, tab badges, and final skeleton coverage audit across every true loading state
2. **Trip Builder v3 extras** — optional Groq “duration tip” + prompt refinements for stop clustering quality
3. **AI Generating advanced UX (optional)** — Lottie/streaming text refinements; keep blur lightweight and performance-safe
4. **Settings hardening** — optional app-level cache/data management actions + UX verification across flows

**Still thin vs v3 Screen 4 (Trip Builder)**

- On generate: prefetch RestCountries, Unsplash cover (timezone captured from Open‑Meteo weather response; no TimeZoneDB)
- Budget slider + **FX hint** (live “≈ home” line when currency ≠ home — **done** on Trip Builder)
- Optional **duration tip** from Groq

**Still thin vs v3 Screen 5 (AI Generating)**

- Lottie / blurred hero / streaming Groq text / Wikipedia facts

---

## Notes / decisions

- **No Zustand**: project uses **Redux Toolkit**; stray `src/store/useAppStore.js` was removed so the tree typechecks cleanly.
- **Primary spec**: `ROAMIO_FINAL_COMPLETE_v3.md` (Section **44** = recommended build order).
