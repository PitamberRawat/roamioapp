import { kvGet, kvRemove, kvSet } from '@utils/sqliteKV';

const KEYS = {
  accessToken: 'auth_access_token',
  refreshToken: 'auth_refresh_token',
  deviceId: 'auth_device_id'
};

export async function getAccessToken() {
  return kvGet(KEYS.accessToken);
}

export async function getRefreshToken() {
  return kvGet(KEYS.refreshToken);
}

export async function setTokens({ accessToken, refreshToken }) {
  if (accessToken) await kvSet(KEYS.accessToken, accessToken);
  if (refreshToken) await kvSet(KEYS.refreshToken, refreshToken);
}

export async function clearTokens() {
  await kvRemove(KEYS.accessToken);
  await kvRemove(KEYS.refreshToken);
}

export async function getOrCreateDeviceId() {
  let id = await kvGet(KEYS.deviceId);
  if (!id) {
    id = `device_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    await kvSet(KEYS.deviceId, id);
  }
  return id;
}
