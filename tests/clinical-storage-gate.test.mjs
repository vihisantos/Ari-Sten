import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { CLINICAL_STORAGE_READY, requireClinicalStorageReady } from '../src/security/clinical-storage-gate.ts';

const patients = readFileSync(new URL('../src/db/patients.ts', import.meta.url), 'utf8');
const sessions = readFileSync(new URL('../src/db/assessment-sessions.ts', import.meta.url), 'utf8');

test('clinical storage is fail-closed in all builds, with no bypass parameter', () => {
  assert.equal(CLINICAL_STORAGE_READY, false);
  assert.throws(() => requireClinicalStorageReady(), /Cadastro e alterações clínicas indisponíveis/);
});

test('every public clinical write function checks gate before touching storage', () => {
  const cases = [
    [patients, ['createPatient', 'updatePatient', 'deletePatient']],
    [sessions, ['createAssessmentSession', 'saveAssessmentCursor', 'saveAssessmentAnswer', 'clearAssessmentAnswer']],
  ];
  for (const [source, names] of cases) {
    assert.match(source, /import \{ requireClinicalStorageReady \}/);
    for (const name of names) {
      const start = source.indexOf('export async function ' + name + '(');
      assert.notEqual(start, -1, name + ' must exist');
      const bodyStart = source.indexOf('): Promise', start);
      assert.notEqual(bodyStart, -1, name + ' must have explicit return type');
      const open = source.indexOf('{', bodyStart);
      assert.match(source.slice(open + 1, open + 130), /^\s*requireClinicalStorageReady\(\);/, name + ' must fail before database writes');
    }
  }
});

test('clinical code does not include an insecure debug override', () => {
  const gate = readFileSync(new URL('../src/security/clinical-storage-gate.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(gate, /process\.env|__DEV__|AsyncStorage|expo-constants|supabase/i);
});
