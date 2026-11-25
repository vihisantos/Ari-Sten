import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const source = readFileSync(new URL('../src/db/patients.ts', import.meta.url), 'utf8');
const docs = readFileSync(new URL('../docs/LOCAL_DATABASE.md', import.meta.url), 'utf8');

test('patient model is offline and uses bound SQL parameters', () => {
  assert.match(source, /expo-sqlite/);
  assert.match(source, /open: openNativeEncryptedDatabase/);
  assert.doesNotMatch(source, /openDatabaseAsync/);
  assert.match(source, /runAsync\(\s*'INSERT INTO patients[^']*\?[^']*'/);
  assert.match(source, /DELETE FROM patients WHERE id = \?/);
  assert.match(source, /withTransactionAsync/);
  assert.doesNotMatch(source, /supabase|fetch\(|axios/);
});

test('SQLite migration creates indexed patients table and is idempotent', () => {
  const match = source.match(/await db\.execAsync\(`([\s\S]*?CREATE TABLE IF NOT EXISTS patients[\s\S]*?)`\);/);
  assert.ok(match, 'migration SQL should be present');
  const db = new DatabaseSync(':memory:');
  db.exec(match[1]);
  db.exec(match[1]);
  const version = db.prepare('PRAGMA user_version').get();
  assert.equal(version.user_version, 1);
  const cols = db.prepare('PRAGMA table_info(patients)').all().map(row => row.name);
  assert.deepEqual(cols, ['id', 'full_name', 'birth_date', 'created_at', 'updated_at']);
  const index = db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name='idx_patients_name'").get();
  assert.ok(index);

  const insert = db.prepare('INSERT INTO patients (id, full_name, birth_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?)');
  insert.run('a', "Ana D'Ávila", null, '2026-11-22T00:00:00Z', '2026-11-22T00:00:00Z');
  assert.equal(db.prepare('SELECT full_name FROM patients WHERE id = ?').get('a').full_name, "Ana D'Ávila");
  assert.throws(() => insert.run('b', 'A', null, 'now', 'now'), /CHECK constraint/);
  db.close();
});

test('sensitive clinical data are explicitly blocked pending encryption and backup', () => {
  assert.match(docs, /validação nativa/);
  assert.match(docs, /não deve cadastrar pacientes reais/);
  assert.match(docs, /backup restaurável/);
});
