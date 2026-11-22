import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const dbSource = readFileSync(new URL('../src/db/patients.ts', import.meta.url), 'utf8');
const repo = readFileSync(new URL('../src/db/professor-profile.ts', import.meta.url), 'utf8');
const screen = readFileSync(new URL('../src/components/ProfessorProfileScreen.tsx', import.meta.url), 'utf8');
const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');

test('version 3 creates singleton local professor profile and migration is idempotent', () => {
  const match = dbSource.match(/if \(version < 3\) \{\s*await db\.execAsync\(`([\s\S]*?)`\);/);
  assert.ok(match, 'SQLite v3 migration exists');
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(match[1]);
    db.exec(match[1]);
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 3);
    const upsert = db.prepare(`INSERT INTO professor_profile (id, display_name, specialty, updated_at)
      VALUES (1, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET
      display_name=excluded.display_name, specialty=excluded.specialty, updated_at=excluded.updated_at`);
    upsert.run('Professor fictício', 'Fisioterapia', 't1');
    upsert.run('Professor teste', 'Reabilitação', 't2');
    const profile = db.prepare('SELECT display_name, specialty FROM professor_profile WHERE id=1').get();
    assert.equal(profile.display_name, 'Professor teste');
    assert.equal(profile.specialty, 'Reabilitação');
    assert.equal(db.prepare('SELECT COUNT(*) AS total FROM professor_profile').get().total, 1);
    assert.throws(() => db.prepare('INSERT INTO professor_profile VALUES (2, ?, ?, ?)').run('outro', '', 't'), /CHECK constraint/);
  } finally { db.close(); }
});

test('settings connect local professor profile without remote auth or sensitive fields', () => {
  assert.match(app, /<ProfessorProfileScreen scheme=\{scheme\} \/>/);
  assert.match(screen, /await loadProfessorProfile\(db\)/);
  assert.match(screen, /await saveProfessorProfile\(db, \{ displayName, specialty \}\)/);
  assert.match(repo, /validateProfessorProfile/);
  assert.match(repo, /ON CONFLICT\(id\) DO UPDATE/);
  assert.doesNotMatch(repo + screen, /fetch\(|supabase|axios|AsyncStorage/i);
  assert.match(screen, /Este perfil não é uma autenticação/);
});
