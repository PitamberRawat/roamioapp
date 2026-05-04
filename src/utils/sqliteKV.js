import SQLite from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

let dbPromise = null;

async function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabase({ name: 'roamio.db', location: 'default' }).then(async (db) => {
      await db.executeSql(
        'CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY NOT NULL, value TEXT)'
      );
      return db;
    });
  }
  return dbPromise;
}

export async function kvGet(key) {
  const db = await getDb();
  const [res] = await db.executeSql('SELECT value FROM kv WHERE key = ?', [key]);
  const row = res.rows.length ? res.rows.item(0) : null;
  return row?.value ?? null;
}

export async function kvSet(key, value) {
  const db = await getDb();
  await db.executeSql('INSERT OR REPLACE INTO kv(key, value) VALUES(?, ?)', [key, value]);
}

export async function kvRemove(key) {
  const db = await getDb();
  await db.executeSql('DELETE FROM kv WHERE key = ?', [key]);
}

