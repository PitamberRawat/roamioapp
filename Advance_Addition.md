# 🧠 TASK: Enhance Travel Itinerary App Using Wikipedia API

## 🎯 Objective

Enhance the existing AI travel app by integrating Wikipedia as a **content enrichment layer**.

The goal is to transform basic itinerary items (place names) into rich, user-friendly entries with:

* Description
* Image
* Context

---

## ⚙️ Existing System (DO NOT MODIFY)

* OpenStreetMap → map rendering
* Nominatim → place → coordinates
* Overpass API → nearby POIs
* AI → itinerary generation (place names only)

---

## ➕ New Layer: Wikipedia Integration

Wikipedia should be used ONLY for:

* Place descriptions
* Images (thumbnails)
* Basic info (intro extract)

DO NOT use it for:

* Coordinates (already handled)
* Nearby places
* Ratings

---

## 🧩 Implementation Requirements

### 1. Create API Service

File:
`src/api/wikipedia.js`

Functions:

### ✅ getPlaceSummary(placeName)

Purpose:
Fetch description + image for a place

API:
Use Wikipedia REST API:
`https://en.wikipedia.org/api/rest_v1/page/summary/{place}`

Steps:

1. Format place name:

   * Replace spaces with underscores
   * Example: "India Gate" → "India_Gate"

2. Fetch data

3. Extract:

   * title
   * extract (short description)
   * thumbnail.source (image URL, if exists)

4. Return:

```json
{
  "title": "",
  "description": "",
  "image": ""
}
```

---

### 2. Update Itinerary Enhancer

File:
`src/services/itineraryEnhancer.js`

Update flow:

For each place in AI itinerary:

1. Get coordinates (existing via Nominatim)
2. Fetch Wikipedia data using getPlaceSummary()
3. Merge into place object

Final structure:

```json
{
  "name": "India Gate",
  "lat": 28.6129,
  "lon": 77.2295,
  "description": "...",
  "image": "...",
  "nearby": []
}
```

---

### 3. Error Handling (IMPORTANT)

If Wikipedia returns:

* 404 → page not found
* missing image

Then:

* description → null or fallback text
* image → null
* DO NOT break the app

---

### 4. Smart Search Improvement (IMPORTANT)

Before calling Wikipedia:

Enhance query using location context:

* "Red Fort" → "Red Fort Delhi"
* "Victoria Memorial" → "Victoria Memorial Kolkata"

This improves match accuracy.

---

### 5. Performance Optimization

* Cache Wikipedia responses (localStorage or in-memory)
* Avoid duplicate API calls for same place
* Add debounce if needed

---

## 🔗 Final Data Flow

User Input
↓
AI Itinerary (place names)
↓
Nominatim → coordinates
↓
Wikipedia → description + image
↓
Overpass → nearby places
↓
Enhanced Itinerary
↓
Render in UI

---

## 🎨 UI Expectations

Each place should display:

* Name
* Image (if available)
* Short description
* Map marker (existing)
* Nearby suggestions (existing)

---

## ✅ Expected Outcome

* Rich, informative itinerary
* No dependency on OpenTripMap
* Fully free stack
* Improved user experience

---

## ⚠️ Constraints

* Do NOT modify existing APIs
* Do NOT introduce paid services
* Keep implementation lightweight and modular
* Ensure graceful fallback for missing data

---

## 🚀 Deliverables

* wikipedia.js API module
* Updated itineraryEnhancer.js
* Clean, reusable functions
* Error-safe implementation

---

END OF TASK
