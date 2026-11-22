import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';

const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
const screen = readFileSync(new URL('../src/components/PatientsScreen.tsx', import.meta.url), 'utf8');
const db = readFileSync(new URL('../src/db/patients.ts', import.meta.url), 'utf8');

test('patient list is connected to local SQLite without network calls', () => {
  assert.match(app, /import \{ PatientsScreen \} from '\.\/src\/components\/PatientsScreen'/);
  assert.match(app, /<PatientsScreen scheme=\{scheme\}/);
  assert.match(screen, /await getDatabase\(\)/);
  assert.match(screen, /await listPatients\(db\)/);
  assert.doesNotMatch(screen, /fetch\(|axios|supabase/i);
});

test('patients screen handles loading, empty, error and retry states', () => {
  assert.match(screen, /state === 'loading'/);
  assert.match(screen, /state === 'ready' && matches.length === 0/);
  assert.match(screen, /state === 'error'/);
  assert.match(screen, /setReload\(value => value \+ 1\)/);
  assert.match(screen, /Pesquisar pacientes por nome/);
});

test('unsafe clinical intake stays disabled until security hardening', () => {
  assert.match(screen, /Cadastro temporariamente bloqueado/);
  assert.match(screen, /Não registre dados reais de pacientes/);
  assert.match(screen, /disabled style=\{styles\.disabledButton\}/);
  assert.match(db, /SQLite is NOT encrypted yet/);
  assert.match(db, /WHERE id = \?/);
});
