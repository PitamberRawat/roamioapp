import { createSlice } from '@reduxjs/toolkit';






const initialState = {
  items: []
};

const budgetSlice = createSlice({
  name: 'budget',
  initialState,
  reducers: {
    addItem: (state, action) => {
      state.items.push(action.payload);
    },
    updateItem: (
    state,
    action) =>



    {
      const idx = state.items.findIndex((i) => i.id === action.payload.itemId);
      if (idx !== -1) Object.assign(state.items[idx], action.payload.updates);
    },
    deleteItem: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload.itemId);
    },
    mergeBudgetFromCloud: (state, action) => {
      state.items = action.payload.items;
    },
    clearTripItems: (state, action) => {
      state.items = state.items.filter((i) => i.tripId !== action.payload.tripId);
    }
  }
});

export const { mergeBudgetFromCloud, addItem, updateItem, deleteItem, clearTripItems } = budgetSlice.actions;
export default budgetSlice.reducer;