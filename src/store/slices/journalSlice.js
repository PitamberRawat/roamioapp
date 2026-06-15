import { createSlice } from '@reduxjs/toolkit';






const initialState = {
  entries: []
};

const journalSlice = createSlice({
  name: 'journal',
  initialState,
  reducers: {
    upsertEntry: (state, action) => {
      const idx = state.entries.findIndex((e) => e.id === action.payload.id);
      if (idx === -1) state.entries.unshift(action.payload);else
      state.entries[idx] = action.payload;
    },
    updateEntry: (state, action) => {
      const idx = state.entries.findIndex((e) => e.id === action.payload.entryId);
      if (idx === -1) return;
      state.entries[idx] = { ...state.entries[idx], ...action.payload.updates };
    },
    deleteEntry: (state, action) => {
      state.entries = state.entries.filter((e) => e.id !== action.payload.entryId);
    },
    mergeJournalFromCloud: (state, action) => {
      state.entries = action.payload.entries;
    },
    clearTripEntries: (state, action) => {
      state.entries = state.entries.filter((e) => e.tripId !== action.payload.tripId);
    }
  }
});

export const { mergeJournalFromCloud, upsertEntry, updateEntry, deleteEntry, clearTripEntries } = journalSlice.actions;
export default journalSlice.reducer;