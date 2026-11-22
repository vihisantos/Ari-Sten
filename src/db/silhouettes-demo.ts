import * as SQLite from 'expo-sqlite';

/**
 * Demonstration only. Stores two bounded numbers, never patient identifiers,
 * comments, images or clinical records. This is not an encrypted clinical DB.
 */
const DB_NAME = 'ari-sten-silhouettes-demo.db';
type ChoiceKind = 'atual' | 'ideal';
export type SilhouetteChoice = number | null;
export interface SilhouetteDemo { atual: SilhouetteChoice; ideal: SilhouetteChoice }
let connection: Promise<SQLite.SQLiteDatabase> | null = null;
let queued: Promise<unknown> = Promise.resolve();

function openDb(): Promise<SQLite.SQLiteDatabase> {
  if (!connection) {
    connection = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      try {
        await db.execAsync(`CREATE TABLE IF NOT EXISTS silhouette_demo (
          choice_kind TEXT PRIMARY KEY NOT NULL CHECK(choice_kind IN ('atual','ideal')),
          silhouette_number INTEGER NOT NULL CHECK(silhouette_number BETWEEN 1 AND 9)
        );`);
        return db;
      } catch (error) {
        await db.closeAsync();
        throw error;
      }
    })().catch(error => { connection = null; throw error; });
  }
  return connection;
}
function serialize<T>(action: () => Promise<T>): Promise<T> {
  const active = queued.then(action, action);
  queued = active.catch(() => undefined);
  return active;
}
export async function loadSilhouetteDemo(): Promise<SilhouetteDemo> {
  await queued;
  const db = await openDb();
  const rows = await db.getAllAsync<{ choice_kind: ChoiceKind; silhouette_number: number }>(
    'SELECT choice_kind, silhouette_number FROM silhouette_demo',
  );
  const result: SilhouetteDemo = { atual: null, ideal: null };
  for (const row of rows) {
    if ((row.choice_kind === 'atual' || row.choice_kind === 'ideal') &&
        Number.isInteger(row.silhouette_number) &&
        row.silhouette_number >= 1 && row.silhouette_number <= 9) {
      result[row.choice_kind] = row.silhouette_number;
    }
  }
  return result;
}
export function saveSilhouetteDemo(kind: ChoiceKind, number: number): Promise<void> {
  if (kind !== 'atual' && kind !== 'ideal') return Promise.reject(new Error('Tipo inválido.'));
  if (!Number.isInteger(number) || number < 1 || number > 9) {
    return Promise.reject(new Error('Silhueta deve estar entre 1 e 9.'));
  }
  return serialize(async () => {
    const db = await openDb();
    await db.runAsync(`INSERT INTO silhouette_demo (choice_kind, silhouette_number)
      VALUES (?, ?) ON CONFLICT(choice_kind) DO UPDATE SET silhouette_number=excluded.silhouette_number`,
    kind, number);
  });
}
export function clearSilhouetteDemo(): Promise<void> {
  return serialize(async () => {
    const db = await openDb();
    await db.runAsync('DELETE FROM silhouette_demo');
  });
}
