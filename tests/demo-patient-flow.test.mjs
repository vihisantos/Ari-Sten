import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canFinishPatient,
  nextPatientId,
  patientInitialsFromName,
  patientNameFromAnswers,
  patientNameAnswerId,
} from '../src/demo/patient-flow.ts';

test('registration reads the name from the transcribed sociodemographic question', () => {
  assert.equal(patientNameAnswerId, 'socio-q01');
  assert.equal(patientNameFromAnswers({ 'socio-q01': '  Maria Silva  ' }), 'Maria Silva');
  assert.equal(patientNameFromAnswers({ 'socio-q01': ['Maria'] }), '');
  assert.equal(patientNameFromAnswers({}), '');
});

test('registration only finishes after an identifying name is typed', () => {
  assert.equal(canFinishPatient({ 'socio-q01': 'Ana' }), true);
  assert.equal(canFinishPatient({ 'socio-q01': '   ' }), false);
  assert.equal(canFinishPatient({ 'socio-q02': 'Feminino' }), false);
});

test('avatar initials come from the typed name without random or clock data', () => {
  assert.equal(patientInitialsFromName('Maria Silva'), 'MS');
  assert.equal(patientInitialsFromName('João'), 'J');
  assert.equal(patientInitialsFromName('  ana  souza  lima '), 'AL');
  assert.equal(patientInitialsFromName(''), '?');
});

test('local patient ids are deterministic and unique for successive records', () => {
  assert.equal(nextPatientId(0), 'paciente-local-1');
  assert.equal(nextPatientId(1), 'paciente-local-2');
  assert.notEqual(nextPatientId(2), nextPatientId(3));
});
