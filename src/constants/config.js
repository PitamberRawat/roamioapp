import { API_BASE_URL } from '@env';

export const API_URL = (API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
