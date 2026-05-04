import { kvGet, kvRemove, kvSet } from '@utils/sqliteKV';

// redux-persist storage adapter backed by SQLite.
export const sqlitePersistStorage = {
  getItem: (key) => kvGet(key),
  setItem: (key, value) => kvSet(key, value),
  removeItem: (key) => kvRemove(key)
};

