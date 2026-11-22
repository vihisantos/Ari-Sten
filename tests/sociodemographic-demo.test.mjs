import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const model = readFileSync(new URL('../src/assessment/demo-options.ts', import.meta.url), 'utf8');
const storage = readFileSync(new URL('../src/db/sociodemographic-demo.ts', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/components/AssessmentPreview.tsx', import.meta.url), 'utf8');

test('demo stores no free text or identifiers and uses isolated database', () => {
  assert.match(storage, /ari-sten-demo\.db/);
  assert.match(storage, /checkAnswer\(itemId, selections\)/);
  assert.match(storage, /validOptions\.includes\(option\)/);
  assert.match(storage, /new Set\(selections\)\.size/);
  assert.match(storage, /saveDemoCursor/);
  assert.match(storage, /clearDemoSession/);
  assert.doesNotMatch(storage, /full_name|birth_date|patient_id|INSERT INTO patients/);
  assert.doesNotMatch(storage, /fetch\(|supabase|axios/);
});

test('demo choice specification covers all checkbox questions, but locks free-text items', () => {
  const expected = [2, 5, 7, 8, 9, 10, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26];
  for (const n of expected) assert.match(model, new RegExp('\\b' + n + ': \\['));
  assert.match(model, /demoMultiSelect = new Set\(\[18\]\)/);
  assert.match(model, /demoLockedNumbers = \[1, 3, 4, 6, 11, 14, 27\]/);
  assert.match(ui, /Não insira informações de pacientes/);
  assert.match(ui, /DEMONSTRAÇÃO OFFLINE/);
});

test('SQLite demo schema can persist and restore choices and cursor', () => {
  const sql = storage.match(/await db\.execAsync\(`([\s\S]*?)`\);/);
  assert.ok(sql, 'demo schema SQL');
  const db = new DatabaseSync(':memory:');
  db.exec(sql[1]);
  db.exec(sql[1]);
  db.prepare('INSERT INTO demo_answers (item_id, selections_json, updated_at) VALUES (?, ?, ?)').run(
    'socio-q02', JSON.stringify(['Masculino']), '2026-11-22T00:00:00Z',
  );
  db.prepare('INSERT INTO demo_cursor (module_id, item_id, updated_at) VALUES (?, ?, ?)').run(
    'sociodemografico', 'socio-q02', '2026-11-22T00:00:00Z',
  );
  assert.deepEqual(JSON.parse(db.prepare('SELECT selections_json FROM demo_answers WHERE item_id = ?').get('socio-q02').selections_json), ['Masculino']);
  assert.equal(db.prepare('SELECT item_id FROM demo_cursor WHERE module_id = ?').get('sociodemografico').item_id, 'socio-q02');
  db.close();
});
