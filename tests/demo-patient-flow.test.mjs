import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ageFromBirthDate,
  applyBirthDateAnswer,
  canFinishPatient,
  formatBirthDateInput,
  nextPatientId,
  patientAgeAnswerId,
  patientBirthDateAnswerId,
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

test('birth date input adds slashes while digits are typed', () => {
  assert.equal(formatBirthDateInput(''), '');
  assert.equal(formatBirthDateInput('1'), '1');
  assert.equal(formatBirthDateInput('15'), '15');
  assert.equal(formatBirthDateInput('150'), '15/0');
  assert.equal(formatBirthDateInput('1508'), '15/08');
  assert.equal(formatBirthDateInput('15081958'), '15/08/1958');
  assert.equal(formatBirthDateInput('15/08/1958'), '15/08/1958');
  assert.equal(formatBirthDateInput('15a/08b/1958'), '15/08/1958');
  assert.equal(formatBirthDateInput('1508195800'), '15/08/1958');
});

test('birth date masks the answer and derives the age automatically', () => {
  const today = new Date(2026, 10, 22);
  const answers = applyBirthDateAnswer({ 'socio-q01': 'Maria' }, '15081958', today);
  assert.equal(answers[patientBirthDateAnswerId], '15/08/1958');
  assert.equal(answers[patientAgeAnswerId], '68');
  assert.equal(ageFromBirthDate('23/11/1958', today), '67');
  assert.equal(ageFromBirthDate('22/11/1958', today), '68');
  assert.equal(ageFromBirthDate('31/02/1958', today), '');
  assert.equal(applyBirthDateAnswer(answers, '31/02/1958', today)[patientAgeAnswerId], undefined);
});
