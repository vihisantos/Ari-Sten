import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';

const panel = readFileSync(new URL('../src/components/PatientsPanel.tsx', import.meta.url), 'utf8');
const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');

test('patients screen renders SQLite-backed panel', () => {
  assert.match(app, /import PatientsPanel from '\.\/src\/components\/PatientsPanel'/);
  assert.match(app, /<PatientsPanel scheme=\{scheme\} \/>/);
});

test('patient form has local CRUD and error and empty states', () => {
  for (const fn of ['getDatabase', 'listPatients', 'createPatient', 'updatePatient', 'deletePatient']) {
    assert.ok(panel.includes(fn), fn + ' must be connected');
  }
  assert.match(panel, /Nenhum cadastro encontrado/);
  assert.match(panel, /setError\(/);
  assert.match(panel, /setLoading\(false\)/);
  assert.match(panel, /Alert\.alert\('Excluir cadastro\?'/);
  assert.match(panel, /disabled=\{saving \|\| loading\}/);
});

test('prototype warns users before using real health data', () => {
  assert.match(panel, /Use somente dados fictícios/);
  assert.match(panel, /não tem criptografia nem backup/);
  assert.doesNotMatch(panel, /supabase|fetch\(|axios|https:\/\//i);
});
