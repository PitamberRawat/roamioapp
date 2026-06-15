import { API_URL } from '../../constants/config';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_URL,
    prepareHeaders: (headers) => headers,
    fetchFn: fetch
  }),
  endpoints: () => ({})
});

export const apiReducer = api.reducer;
export const apiMiddleware = api.middleware;