import { createSlice } from '@reduxjs/toolkit';


const initialState = {
  name: '',
  travelStyles: [],
  budgetLevel: 'mid-range',
  defaultCurrency: 'USD',
  themeMode: 'system',
  temperatureUnit: 'celsius',
  notificationsEnabled: true,
  hasCompletedOnboarding: false
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    updatePreferences: (state, action) => {
      Object.assign(state, action.payload);
    },
    completeOnboarding: (state) => {
      state.hasCompletedOnboarding = true;
    },
    resetPreferences: () => initialState
  }
});

export const { updatePreferences, completeOnboarding, resetPreferences } = userSlice.actions;
export default userSlice.reducer;