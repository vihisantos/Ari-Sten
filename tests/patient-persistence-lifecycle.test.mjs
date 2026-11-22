import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { URL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const source = readFileSync(new URL('../src/db/patients.ts', import.meta.url), 'utf8');
function sqlFromSource(re, label) {
  const match = source.match(re);
  assert.ok(match, label + ' must exist in patient repository');
  return match[1];
}
const schema = sqlFromSource(/await db\.execAsync\(`([\s\S]*?CREATE TABLE IF NOT EXISTS patients[\s\S]*?)`\);/, 'migration');
const insert = sqlFromSource(/await db\.runAsync\(\s*'([^']*INSERT INTO patients[^']*)'/, 'insert');
const update = sqlFromSource(/await db\.runAsync\(\s*'([^']*UPDATE patients[^']*)'/, 'update');
const remove = sqlFromSource(/await db\.runAsync\('([^']*DELETE FROM patients[^']*)'/, 'delete');
const select = sqlFromSource(/await db\.getFirstAsync<PatientRow>\(\s*'([^']*SELECT[^']*WHERE id = \?)'/, 'lookup');

test('patients persist offline through database close and reopen', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ari-sten-sqlite-'));
  const path = join(dir, 'test.db');
  try {
    let db = new DatabaseSync(path);
    db.exec(schema);
    const now = '2026-11-22T00:00:00.000Z';
    const id = db.prepare("SELECT lower(hex(randomblob(16))) AS id").get().id;
    assert.match(id, /^[0-9a-f]{32}$/);
    db.prepare(insert).run(id, "Paciente fictício O'Neil", '1990-01-31', now, now);
    db.close();

    db = new DatabaseSync(path);
    db.exec(schema); // schema is idempotent when reopened
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 1);
    assert.equal(db.prepare(select).get(id).full_name, "Paciente fictício O'Neil");
    assert.equal(db.prepare('SELECT count(*) AS count FROM patients').get().count, 1);

    const revised = 'Paciente fictício atualizado';
    assert.equal(db.prepare(update).run(revised, null, now, id).changes, 1);
    assert.equal(db.prepare(select).get(id).full_name, revised);
    assert.equal(db.prepare(select).get(id).birth_date, null);
    assert.equal(db.prepare(update).run('Ausente', null, now, 'missing-id').changes, 0);
    assert.equal(db.prepare(remove).run(id).changes, 1);
    assert.equal(db.prepare(select).get(id), undefined);
    assert.equal(db.prepare(remove).run(id).changes, 0);
    db.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('bound SQL statements cannot inject through patient input or lookup', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(schema);
    const malicious = "Paciente fictício'); DROP TABLE patients; --";
    db.prepare(insert).run('safe-id', malicious, null, 'time', 'time');
    assert.equal(db.prepare(select).get('safe-id').full_name, malicious);
    assert.equal(db.prepare(select).get("' OR 1=1 --"), undefined);
    assert.equal(db.prepare('SELECT count(*) AS count FROM patients').get().count, 1);
    assert.throws(() => db.prepare(insert).run('short', 'A', null, 'time', 'time'), /CHECK constraint/);
    assert.throws(() => db.prepare(insert).run('safe-id', 'Paciente duplicado', null, 'time', 'time'), /UNIQUE constraint/);
  } finally {
    db.close();
  }
});

test('no unsafe real-patient write UI is exposed before privacy safeguards', () => {
  const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  const screen = readFileSync(new URL('../src/components/PatientsScreen.tsx', import.meta.url), 'utf8');
  assert.match(app, /<PatientsScreen scheme=\{scheme\}/);
  assert.match(screen, /Cadastro temporariamente bloqueado/);
  assert.match(screen, /Não registre dados reais de pacientes/);
  assert.match(screen, /disabled style=\{styles\.disabledButton\}/);
});
