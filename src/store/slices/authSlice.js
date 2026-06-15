import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { clearTokens, setTokens } from '@utils/authStorage';
import { fetchMe, loginUser, registerUser } from '../../services/roamioApi';

export const loginThunk = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    const data = await loginUser({ email, password });
    await setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    return data.user;
  } catch (err) {
    return rejectWithValue(err.message || 'Login failed');
  }
});

export const registerThunk = createAsyncThunk(
  'auth/register',
  async ({ email, password, name }, { rejectWithValue }) => {
    try {
      const data = await registerUser({ email, password, name });
      await setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
      return data.user;
    } catch (err) {
      return rejectWithValue(err.message || 'Registration failed');
    }
  }
);

export const restoreSessionThunk = createAsyncThunk('auth/restoreSession', async (_, { rejectWithValue }) => {
  try {
    const data = await fetchMe();
    return data.user;
  } catch (err) {
    await clearTokens();
    return rejectWithValue(err.message || 'Session expired');
  }
});

export const logoutThunk = createAsyncThunk('auth/logout', async () => {
  await clearTokens();
});

const initialState = {
  user: null,
  isAuthenticated: false,
  isGuestMode: false,
  bootStatus: 'loading',
  status: 'idle',
  error: null,
  syncStatus: 'idle',
  lastSyncedAt: null,
  syncError: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSyncStatus: (state, action) => {
      state.syncStatus = action.payload.status;
      if (action.payload.lastSyncedAt) state.lastSyncedAt = action.payload.lastSyncedAt;
      if (action.payload.error !== undefined) state.syncError = action.payload.error;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
    enterGuestMode: (state) => {
      state.isGuestMode = true;
      state.error = null;
    },
    setBootReady: (state) => {
      state.bootStatus = 'ready';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.status = 'idle';
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isGuestMode = false;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = 'idle';
        state.error = action.payload;
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(registerThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.status = 'idle';
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isGuestMode = false;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.status = 'idle';
        state.error = action.payload;
      })
      .addCase(restoreSessionThunk.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isGuestMode = false;
      })
      .addCase(restoreSessionThunk.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isGuestMode = false;
        state.lastSyncedAt = null;
        state.syncStatus = 'idle';
        state.syncError = null;
      });
  }
});

export const { setSyncStatus, clearAuthError, enterGuestMode, setBootReady } = authSlice.actions;
export default authSlice.reducer;
