import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const ui = read('src/components/PatientAssessmentScreen.tsx');
const patients = read('src/components/PatientsScreen.tsx');
test('patient-bound QA uses scoped snapshots and authenticated database', () => {
  assert.match(patients, /<PatientAssessmentScreen key=\{selectedPatient.id\}/);
  assert.match(ui, /listAssessmentSessions\(db, patient.id\)/);
  assert.match(ui, /createAssessmentSession\(db, patient.id, VERSION\)/);
  assert.match(ui, /loadPatientAssessmentSnapshot\(db, patient.id, id\)/);
  assert.match(ui, /snapshot.session.protocolVersion !== VERSION/);
  assert.match(ui, /db !== connection.current/);
  assert.doesNotMatch(ui, /saveDemoAnswer|saveDemoCursor|openDatabaseAsync/);
});
test('QA navigation and fixed-choice answers wait for successful persistence', () => {
  assert.match(ui, /await saveAssessmentCursor\(db, sessionId, target, protocol\);[\s\S]*?setCursor\(target\)/);
  assert.match(ui, /await saveAssessmentAnswer\(db, sessionId, cursor, protocol, 'answered', encodeSocioAnswer\(answer\)\)/);
  assert.match(ui, /await clearAssessmentAnswer\(db, sessionId, cursor, protocol\)/);
  assert.match(ui, /working.current \|\| !ready/);
  assert.match(ui, /validSelections\(question.id, selection\)/);
  assert.match(ui, /textQueue.enqueue\(answer/);
  assert.match(ui, /Tentar salvar novamente/);
  assert.doesNotMatch(ui, /fetch\(/);
});
