import * as SQLite from 'expo-sqlite';
import { demoOptions, demoMultiSelect } from '../assessment/demo-options';
import { sociodemographicQuestions } from '../assessment/sociodemographic';

/**
 * Isolated DEMONSTRATION database. No patient IDs, names, birth dates, notes,
 * numeric answers or arbitrary input are accepted. NOT suitable for clinical use.
 * This must not be confused with protected clinical answer persistence (#19).
 */
const DATABASE_NAME = 'ari-sten-demo.db';
const DEMO_MODULE = 'sociodemografico';
const allowedIds = new Set(sociodemographicQuestions.map(question => question.id));
let connection: Promise<SQLite.SQLiteDatabase> | null = null;
let writes: Promise<unknown> = Promise.resolve();

export interface DemoSnapshot {
  answers: Record<string, string[]>;
  currentItemId: string | null;
}

async function database(): Promise<SQLite.SQLiteDatabase> {
  if (!connection) {
    connection = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      try {
        await db.execAsync(`
          CREATE TABLE IF NOT EXISTS demo_answers (
            item_id TEXT PRIMARY KEY NOT NULL,
            selections_json TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS demo_cursor (
            module_id TEXT PRIMARY KEY NOT NULL,
            item_id TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
        `);
        return db;
      } catch (error) {
        await db.closeAsync();
        throw error;
      }
    })().catch(error => { connection = null; throw error; });
  }
  return connection;
}

function checkAnswer(itemId: string, selections: readonly string[]): void {
  const question = sociodemographicQuestions.find(item => item.id === itemId);
  if (!question) throw new Error('Questão de demonstração inválida.');
  const validOptions = demoOptions[question.number];
  if (!validOptions || selections.some(option => !validOptions.includes(option))) {
    throw new Error('Somente alternativas predefinidas podem ser salvas na demonstração.');
  }
  if (new Set(selections).size !== selections.length ||
      (!demoMultiSelect.has(question.number) && selections.length > 1)) {
    throw new Error('Seleção inválida para esta questão.');
  }
}

function enqueue<T>(action: () => Promise<T>): Promise<T> {
  const pending = writes.then(action, action);
  writes = pending.catch(() => undefined);
  return pending;
}

export async function loadDemoSnapshot(): Promise<DemoSnapshot> {
  await writes;
  const db = await database();
  const rows = await db.getAllAsync<{ item_id: string; selections_json: string }>(
    'SELECT item_id, selections_json FROM demo_answers',
  );
  const answers: Record<string, string[]> = {};
  for (const row of rows) {
    try {
      const selections: unknown = JSON.parse(row.selections_json);
      if (Array.isArray(selections) && selections.every(value => typeof value === 'string')) {
        checkAnswer(row.item_id, selections);
        answers[row.item_id] = selections;
      }
    } catch {
      // Ignore malformed or outdated demonstration rows.
    }
  }
  const cursor = await db.getFirstAsync<{ item_id: string }>(
    'SELECT item_id FROM demo_cursor WHERE module_id = ?', DEMO_MODULE,
  );
  return { answers, currentItemId: cursor && allowedIds.has(cursor.item_id) ? cursor.item_id : null };
}

export function saveDemoAnswer(itemId: string, selections: string[]): Promise<void> {
  checkAnswer(itemId, selections);
  return enqueue(async () => {
    const db = await database();
    if (selections.length === 0) {
      await db.runAsync('DELETE FROM demo_answers WHERE item_id = ?', itemId);
    } else {
      await db.runAsync(
        `INSERT INTO demo_answers (item_id, selections_json, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(item_id) DO UPDATE SET selections_json = excluded.selections_json,
           updated_at = excluded.updated_at`,
        itemId, JSON.stringify(selections), new Date().toISOString(),
      );
    }
  });
}

export function saveDemoCursor(itemId: string): Promise<void> {
  if (!allowedIds.has(itemId)) return Promise.reject(new Error('Questão inválida.'));
  return enqueue(async () => {
    const db = await database();
    await db.runAsync(
      `INSERT INTO demo_cursor (module_id, item_id, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(module_id) DO UPDATE SET item_id = excluded.item_id,
         updated_at = excluded.updated_at`,
      DEMO_MODULE, itemId, new Date().toISOString(),
    );
  });
}

export function clearDemoSession(): Promise<void> {
  return enqueue(async () => {
    const db = await database();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM demo_answers');
      await db.runAsync('DELETE FROM demo_cursor WHERE module_id = ?', DEMO_MODULE);
    });
  });
}
