import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  trips: [],
  activeTripId: null
};

const tripSlice = createSlice({
  name: 'trips',
  initialState,
  reducers: {
    addTrip: (state, action) => {
      state.trips.push(action.payload);
      state.activeTripId = action.payload.id;
    },
    updateTrip: (state, action) => {
      const idx = state.trips.findIndex((t) => t.id === action.payload.tripId);
      if (idx !== -1) Object.assign(state.trips[idx], action.payload.updates);
    },
    deleteTrip: (state, action) => {
      state.trips = state.trips.filter((t) => t.id !== action.payload.tripId);
      if (state.activeTripId === action.payload.tripId) state.activeTripId = null;
    },
    setActiveTrip: (state, action) => {
      state.activeTripId = action.payload.tripId;
    },
    setStopVisited: (
    state,
    action) =>
    {
      const trip = state.trips.find((t) => t.id === action.payload.tripId);
      const day = trip?.itinerary.find((d) => d.id === action.payload.dayId);
      const stop = day?.stops.find((s) => s.id === action.payload.stopId);
      if (stop) stop.isVisited = action.payload.isVisited;
    },
    markStopVisited: (
    state,
    action) =>
    {
      const trip = state.trips.find((t) => t.id === action.payload.tripId);
      const day = trip?.itinerary.find((d) => d.id === action.payload.dayId);
      const stop = day?.stops.find((s) => s.id === action.payload.stopId);
      if (stop) stop.isVisited = true;
    },
    reorderStops: (
    state,
    action) =>
    {
      const trip = state.trips.find((t) => t.id === action.payload.tripId);
      const day = trip?.itinerary.find((d) => d.id === action.payload.dayId);
      if (day) day.stops = action.payload.newOrder.map((s, i) => ({ ...s, order: i + 1 }));
    },
    reorderDays: (
    state,
    action) =>
    {
      const trip = state.trips.find((t) => t.id === action.payload.tripId);
      if (!trip || !Array.isArray(trip.itinerary)) return;

      const newOrder = Array.isArray(action.payload.newOrder) ? action.payload.newOrder : [];
      // When users reorder days, we keep the *content* with the moved day,
      // but recompute the "day number" + "date" to match the new sequence.
      // This prevents mismatches like "Day 2" showing the old Day 3 date.
      const base = String(trip.startDate ?? '').trim();
      const baseDate = base ? new Date(`${base}T00:00:00`) : null;

      trip.itinerary = newOrder.map((d, i) => {
        let nextDate = d.date;
        if (baseDate && !Number.isNaN(baseDate.getTime())) {
          const dt = new Date(baseDate.getTime());
          dt.setDate(dt.getDate() + i);
          const yyyy = dt.getFullYear();
          const mm = String(dt.getMonth() + 1).padStart(2, '0');
          const dd = String(dt.getDate()).padStart(2, '0');
          nextDate = `${yyyy}-${mm}-${dd}`;
        }

        return {
          ...d,
          dayNumber: i + 1,
          date: nextDate
        };
      });
    },
    mergeTripsFromCloud: (state, action) => {
      state.trips = action.payload.trips;
      if (action.payload.activeTripId !== undefined) {
        state.activeTripId = action.payload.activeTripId;
      }
    },
    updateStopNote: (state, action) => {
      state.trips.forEach((trip) =>
      trip.itinerary.forEach((day) =>
      day.stops.forEach((stop) => {
        if (stop.id === action.payload.stopId) stop.userNotes = action.payload.note;
      })
      )
      );
    }
  }
});

export const {
  mergeTripsFromCloud,
  addTrip,
  updateTrip,
  deleteTrip,
  setActiveTrip,
  setStopVisited,
  markStopVisited,
  reorderStops,
  reorderDays,
  updateStopNote
} = tripSlice.actions;

export default tripSlice.reducer;