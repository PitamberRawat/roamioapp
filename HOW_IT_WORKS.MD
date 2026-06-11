# HOW IT WORKS (living doc)

Last updated: 2026-05-04

This is a short, practical “how it works” reference for the **current codebase**.
It complements:
- `ROAMIO_PROGRESS.md` (what’s done / what’s next)
- `ROAMIO_FINAL_COMPLETE_v3.md` (the long-form target spec)

---

## App architecture (high level)

- **Navigation**
  - Bottom tabs: `src/navigation/MainTabNavigator.jsx` with custom UI in `src/navigation/CustomTabBar.jsx`
  - Home stack: `src/navigation/HomeStackNavigator.jsx` with `Home → TripBuilder → AIGenerating → Itinerary → StopDetail → Weather → Budget`

- **State**
  - Redux Toolkit + persistence (SQLite): `src/store/store.js`
  - Trips are stored in `tripSlice` (`src/store/slices/tripSlice.js`)
  - Budget items in `budgetSlice`, currency rates in `currencySlice`, journal entries in `journalSlice`

- **Global UX + safety (root wrappers)**
  - Toasts: `src/components/common/ToastProvider.jsx` (`useToast().show(...)`)
  - Error boundary: `src/components/common/AppErrorBoundary.jsx`
  - Boot skeleton: `src/components/common/AppBootSkeleton.jsx` is used as the `PersistGate` loading UI in `src/App.jsx`

---

## Dialogs / confirms (no native Alert)

### What happens
- Instead of using `Alert.alert`, the app uses a shared, styled modal dialog for:
  - confirm delete actions (trip / expense / journal)
  - simple informational alerts (e.g. missing Groq key)

### Where it lives
- Provider + hook: `src/components/common/DialogProvider.jsx` (`useDialog().alert()` / `useDialog().confirm()`)
- Wired at root: `src/App.jsx` wraps navigation in `DialogProvider`

---

## Skeleton loaders (polish)

### What happens
- A lightweight skeleton system is used for initial-load states so screens don’t flash empty content.
- Skeleton containers are designed to **fill the whole viewport**, including bottom safe area, so there’s no “partial skeleton / empty strip” on tall devices.

### Where it lives
- `src/components/common/Skeleton.jsx` (`Skeleton`, `SkeletonRow`)
- Implemented on:
  - `src/screens/Weather/WeatherScreen.jsx` (initial forecast load)
  - `src/screens/Map/MapTabGate.jsx` (Map tab preflight load)
  - `src/screens/Map/MapScreen.jsx` (search suggestions while loading)
  - `src/screens/Itinerary/ItineraryScreen.jsx` (itinerary list skeleton)
  - App boot: `src/App.jsx` via `PersistGate loading={<AppBootSkeleton />}`

---

## Reusable screen backgrounds + glass surfaces

### What happens
- The app now has a reusable cinematic background wrapper for screen-level image backdrops.
- It uses `ImageBackground` with `cover`, a subtle readability overlay, and safe-area content layering.
- UI glassmorphism is implemented with a reusable card component:
  - semi-transparent tint
  - low-opacity light border
  - rounded corners
  - optional blur (iOS), with safe fallback elsewhere
- Blur is intentionally scoped to card surfaces (not full-screen) to avoid “foggy” visuals and reduce jank risk.

### Where it lives
- Background wrapper: `src/components/layout/BackgroundScreen.jsx`
- Glass surface: `src/components/common/GlassCard.jsx`
- Theme signal used by these wrappers: `src/theme/useColors.js` (`isDark`, `scheme`)

### Current rollout
- Home default background: `src/images/bg1.jpg` (`src/screens/Home/HomeScreen.jsx`)
- Journal list default background: `src/images/bg2.jpg` (`src/screens/Journal/JournalScreen.jsx`)
- Journal entry default background: `src/images/bg2.jpg` (`src/screens/Journal/JournalEntryScreen.jsx`)
- Itinerary default background: `src/images/bg1.jpg` (`src/screens/Itinerary/ItineraryScreen.jsx`)
- Trip cards on Home support a glass style variant: `src/components/trips/TripCard.jsx` (`variant="glass"`)

---

## AI generating screen (status + cancel safety + polish)

### What happens
- `AIGeneratingScreen` runs itinerary generation once per input signature (single-flight).
- Cancel invalidates the in-flight run (stale-run guard) and navigates back without persisting changes.
- UI polish includes hero visuals + progress steps + rotating “facts” copy.

### Where it lives
- `src/screens/TripBuilder/AIGeneratingScreen.jsx`

---

## Trip creation + enrichment (country + cover)

### What happens
- When you generate/update a trip in `AIGeneratingScreen`, we create/update a `Trip` object in Redux.
- We enrich the trip **best-effort**:
  - **Country** + **countryCode** via RestCountries
  - **coverImageUrl** via Unsplash (requires `UNSPLASH_ACCESS_KEY`)
- If enrichment fails, the trip still saves (no blocking).

### Where it lives
- Trip creation/update: `src/screens/TripBuilder/AIGeneratingScreen.jsx`
- Enrichment orchestrator: `src/api/tripEnrichment.js`
- RestCountries: `src/api/restCountries.js`
- Unsplash: `src/api/unsplash.js`
- Trip rendering: `src/components/trips/TripCard.jsx` (shows the cover image if present)

### Cover gotcha we fixed (long autocomplete strings)
- Nominatim suggestions can include long comma-separated place strings and postal/pincode digits.
- Unsplash search works best with shorter queries (e.g. `City, Country`).
- Fix: `src/api/unsplash.js` normalizes the destination query (strip postal codes / punctuation, prefer `city + country`, and fallback to city-only if needed).

### Gotcha we fixed (Unsplash key not being read)
- Babel dotenv plugin uses `safe: true` (`babel.config.js`), so keys must be present in `.env.example`.
- Fix: add `UNSPLASH_ACCESS_KEY` to `.env.example`, restart Metro, regenerate.

---

## Trip Builder destination autocomplete (Nominatim)

### What happens
- As you type a destination, we query Nominatim with debounce and show a dropdown.
- Tapping a suggestion fills the destination, dismisses the keyboard, and closes the dropdown.
- The input includes a clear (X) button.
- On Android, the suggestions dropdown supports nested scrolling (so the list scrolls even inside the page scroll).

### Where it lives
- Screen: `src/screens/TripBuilder/TripBuilderScreen.jsx`
- API: `src/api/nominatim.js` (`searchPlaces`)

---

## Itinerary reordering (days + stops)

### What happens
- In `ItineraryScreen`, users can reorder:
  - **Days** (move up/down)
  - **Stops within a day** (move up/down)
- When days are reordered, the app recomputes:
  - `dayNumber` (1..N)
  - `day.date` sequence starting from `Trip.startDate` so Day numbers and dates stay aligned.

### Where it lives
- Reducers: `src/store/slices/tripSlice.js`
  - `reorderStops({ tripId, dayId, newOrder })`
  - `reorderDays({ tripId, newOrder })`
- UI: `src/screens/Itinerary/ItineraryScreen.jsx`

## Itinerary enrichment (Wikipedia)

### What happens
- After an itinerary is generated (Groq/OpenRouter/Ollama/OSM fallback), we best‑effort enrich stops with:
  - a short Wikipedia extract appended to `stop.description`
  - `stop.imageUrl` + `stop.wikipedia` metadata

### Where it lives
- Wikipedia API helper: `src/api/wikipedia.js`
- Enrichment step: `src/api/ai/aiItinerary.js`

### Wikimedia image gotcha (Android)
- Wikimedia image URLs can return **403** unless a `User-Agent`/`Referer` is sent.
- UI uses `Image` `source={{ uri, headers: {...} }}` in:
  - `src/screens/Itinerary/ItineraryScreen.jsx`
  - `src/screens/Itinerary/StopDetailScreen.jsx`

---

## Weather + timezone (no TimeZoneDB)

### What happens
- Weather is fetched from Open‑Meteo (`timezone=auto`).
- Open‑Meteo returns an **IANA timezone string** (e.g. `Asia/Kolkata`).
- We store that on the trip as `Trip.timeZone` (optional field).
- UI computes destination-local time client-side using:
  - `new Date().toLocaleString(..., { timeZone })`

### Where it lives
- Weather fetch: `src/api/openMeteo.js`
  - Returns `WeatherData.timeZone`
- Weather UI + trip timezone persistence: `src/screens/Weather/WeatherScreen.jsx`
  - After fetch: `updateTrip({ tripId, updates: { timeZone } })`
- Types:
  - `src/types/weather.js` (`WeatherData.timeZone`)
  - `src/types/trip.js` (`Trip.timeZone?`)

---

## Budget (currency, donut, overspend, swipe actions)

### Currency + totals
- Rates from Frankfurter/ECB are cached in Redux and persisted via SQLite KV (see `src/utils/storage.js`).
- Budget supports **home ↔ trip currency** display mode.

### Overspend handling
- `spentRatio = spent ÷ budget` can exceed 1.
- Donut arc is clamped for drawing, but the **center percent is the real percent** (can be >100%).
- When over budget, the donut and copy go **red** and an **“Over budget by …”** banner appears.

### Swipe interactions
- Expense rows use swipe:
  - **Swipe right**: Edit
  - **Swipe left**: Delete

### Where it lives
- Budget screen: `src/screens/Budget/BudgetScreen.jsx`
- Donut: `src/components/budget/BudgetDonut.jsx`
- Swipe row: `src/components/budget/BudgetExpenseSwipeRow.jsx`
- Currency: `src/api/frankfurter.js`, `src/hooks/useCurrency.js`, `src/store/slices/currencySlice.js`

---

## Shared swipe actions (Edit/Delete)

### The rule
Using RNGH `Swipeable`:
- **Swipe right (finger → right)** reveals **LEFT actions** (`renderLeftActions`) → we use for **Edit**
- **Swipe left (finger → left)** reveals **RIGHT actions** (`renderRightActions`) → we use for **Delete**

### What the component does
- Adds light haptic on open
- Disables overshoot bounce
- Closes the row before calling the action callback

### Where it lives
- Shared component: `src/components/common/SwipeActionsRow.jsx`
- Used by:
  - `src/components/budget/BudgetExpenseSwipeRow.jsx`
  - `src/components/trips/TripCard.jsx`
  - `src/screens/Journal/JournalScreen.jsx`

### Extra behavior (exclusive open row)
- Only one swipe row can be open at a time; opening a new row auto-closes the previously-open row.

---

## Journal (entries, trip association, AI summary)

### What happens
- Journal entries are stored in Redux and persisted.
- Create/edit via bottom sheet.
- Entries can be opened into a **detail screen** (read full body).
- Each entry can be associated to a trip (`entry.tripId`) using a quick “Trip” pill picker.
- If `GROQ_API_KEY` is present, we generate a short **plain-text** summary for the entry and store it as `entry.aiSummary` (best-effort).
- You can **regenerate** the AI summary from the entry detail screen (best-effort Groq).
- The journal list supports **filtering** (All / Active / specific trip).
- List supports swipe edit/delete (shared swipe actions).

### Where it lives
- Screen: `src/screens/Journal/JournalScreen.jsx`
- Entry detail: `src/screens/Journal/JournalEntryScreen.jsx`
- Editor sheet: `src/components/journal/AddJournalEntrySheet.jsx`
- Slice: `src/store/slices/journalSlice.js`
- Types: `src/types/journal.js`
- Groq text helper: `src/api/ai/groqText.js`

---

## What’s next (planned)

Next priorities (see `ROAMIO_PROGRESS.md`):
- Continue **Section 41** polish (deep links, BlurHash, dark-mode audit, skeleton coverage audit)
- Optional AI Generating polish (Lottie/blur/streaming copy)

---

## Deep links (basic)

### What happens
- The app supports opening core routes via `roamio://...`.

### Supported routes (current)
- `roamio://trip/<tripId>` → opens `Itinerary` for that trip
- `roamio://trip/<tripId>/stop/<stopId>` → opens stop detail
- `roamio://journal/<entryId>` → opens a journal entry

### Where it lives
- Linking config: `src/App.jsx` (`NavigationContainer linking={...}`)

---

## Android build note (Gradle 8/9+)

### What happened
- `react-native-sqlite-storage` referenced `jcenter()` in `platforms/android/build.gradle`.
- Newer Gradle removes `jcenter()` entirely, causing builds to fail with `Could not find method jcenter()`.

### Fix (what we did)
- Patched `jcenter()` → `mavenCentral()` in:
  - `node_modules/react-native-sqlite-storage/platforms/android/build.gradle`
- Made it persistent across installs via:
  - `patch-package` (`patches/react-native-sqlite-storage+6.0.1.patch`)
  - `package.json` `postinstall: "patch-package"`

---

## Settings

### Home currency picker
- Changing home currency updates `user.defaultCurrency` (Redux).
- Does **not** force a network call on every tap. FX refresh happens on-demand (when needed) or via manual refresh.

### Preferences + data
- Temperature unit (`celsius` / `fahrenheit`)
- Notifications (`on` / `off`)
- Data actions: clear cached exchange rates (Redux cache) and reset preferences (with confirm)

### Where it lives
- Screen: `src/screens/Settings/SettingsScreen.jsx`
- User prefs: `src/store/slices/userSlice.js`
- FX fetch: `src/store/slices/currencySlice.js`, `src/hooks/useCurrency.js`

---

## Maps (real map + trip markers)

### What happens
- `MapScreen` renders a real MapLibre map using OpenStreetMap raster tiles (no API key).
- It plots markers for the **active trip** using itinerary stop coordinates.
- The “Recenter” button animates the camera to fit the active trip’s marker region.
- The “Search” box runs a **forward geocode** against Nominatim (OSM) and flies the camera to the selected result.
- Search UX: a single **top search bar** with suggestions dropdown; selecting a suggestion flies the camera, dismisses the keyboard, and hides suggestions. Search resets when leaving the Map tab.
- The active trip’s stops are connected with a simple **polyline** (connect-the-dots). (Real routing can be added later.)
- Stop dots are rendered as **map layers** (`ShapeSource` + `CircleLayer`) so they stay perfectly aligned with the polyline at every zoom.
- Accuracy guardrails:
  - Coordinates are **sanitized** in generation to avoid bad GPS points (lat/lng swap detection + snap-to-destination when wildly off).
  - Map rendering also applies a last-mile **lat/lng swap + range validation** to prevent incorrect dots/lines from ever being plotted.
- Bottom sheet UX:
  - Stop selection flies the camera to the selected dot.
  - Bottom sheet includes a **day-grouped stop list** (scrollable inside the sheet).
  - Sheet actions link back into the app (`View itinerary`, `Open stop`).
- Layers: `Layers` FAB toggles route line and stop dots (declutter).
- Bottom sheet max expanded height is capped (75% snap point) so content scrolls inside the sheet.

### Where it lives
- Screen: `src/screens/Map/MapScreen.jsx`
- Search API: `src/api/nominatim.js` (`searchPlaces()`)

