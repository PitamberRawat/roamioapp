import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchExchangeRates } from '@api/frankfurter';

import { storage } from '@utils/storage';

const CACHE_MS = 6 * 60 * 60 * 1000;

function cacheKey(base) {
  return `fx_rates_${base.toUpperCase()}`;
}

export const fetchExchangeRatesThunk = createAsyncThunk(



  'currency/fetchExchangeRates', async (baseCurrency, { rejectWithValue }) => {
    const base = baseCurrency.trim().toUpperCase() || 'USD';
    const key = cacheKey(base);
    try {
      const cached = storage.getString(key);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (
        parsed?.base?.toUpperCase() === base &&
        typeof parsed.lastFetched === 'number' &&
        Date.now() - parsed.lastFetched < CACHE_MS)
        {
          return parsed;
        }
      }
      const rates = await fetchExchangeRates(base);
      storage.set(key, JSON.stringify(rates));
      return rates;
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not load exchange rates.';
      return rejectWithValue(msg);
    }
  });







const initialState = {
  rates: null,
  status: 'idle',
  error: null
};

const currencySlice = createSlice({
  name: 'currency',
  initialState,
  reducers: {
    clearRates: (state) => {
      state.rates = null;
      state.status = 'idle';
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.
    addCase(fetchExchangeRatesThunk.pending, (state) => {
      state.status = 'loading';
      state.error = null;
    }).
    addCase(fetchExchangeRatesThunk.fulfilled, (state, action) => {
      state.status = 'succeeded';
      state.rates = action.payload;
      state.error = null;
    }).
    addCase(fetchExchangeRatesThunk.rejected, (state, action) => {
      state.status = 'failed';
      state.error = action.payload ?? action.error.message ?? 'Failed to load rates.';
    });
  }
});

export const { clearRates } = currencySlice.actions;
export default currencySlice.reducer;