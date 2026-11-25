import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import {
  ageFromBirthDate,
  patientInitialsFromName,
  patientSummaryFromAnswers,
} from '../src/demo/patient-flow.ts';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const card = read('src/demo/PatientContextCard.tsx');
const shell = read('src/demo/AppDemo.tsx');
const assessment = read('src/demo/DemoAssessment.tsx');
const data = read('src/demo/data.ts');

test('patient card grows automatically from the answers already typed', () => {
  assert.deepEqual(patientSummaryFromAnswers({}), []);
  const partial = patientSummaryFromAnswers({ 'socio-q01': 'Maria Silva', 'socio-q02': 'Feminino' });
  assert.deepEqual(partial, [{ id: 'socio-q02', label: 'Sexo', value: 'Feminino' }]);

  const today = new Date(2026, 10, 22);
  const complete = patientSummaryFromAnswers({
    'socio-q01': 'Maria Silva',
    'socio-q04': '12/03/1950',
    'socio-q06': 'Católica',
    'socio-q19': ['Losartana', 'Dipirona'],
    'socio-q21': 'Não',
  });
  assert.deepEqual(complete.map(item => item.id), ['socio-q04', 'socio-q03', 'socio-q06', 'socio-q19', 'socio-q21']);
  assert.equal(complete[0].value, '12/03/1950');
  assert.equal(complete[1].value, ageFromBirthDate('12/03/1950', today));
  assert.equal(complete[3].value, 'Losartana, Dipirona');
  assert.equal(patientInitialsFromName('Maria Silva'), 'MS');
});

test('name creates a local draft immediately and later answers update the same card', () => {
  assert.match(data, /draft\?: boolean/);
  assert.match(shell, /draftPatientId = useRef<string \| null>\(null\)/);
  assert.match(shell, /const name = patientNameFromAnswers\(answers\);[\s\S]*?if \(!name\) return;/);
  assert.match(shell, /const id = draftPatientId\.current \?\? nextPatientId\(patients\.length\)/);
  assert.match(shell, /draft: screen === 'novo-paciente'/);
  assert.match(shell, /setCurrentPatient\(current => current\?\.id === id/);
  assert.match(shell, /setPatients\(current => current\.some\(patient => patient\.id === id\)/);
  assert.match(shell, /draftPatientId\.current = null;/);
  assert.doesNotMatch(shell, /AsyncStorage|SecureStore|fetch\(|expo-sqlite/);
});

test('ficha appears in registration and assessment without touching the read-only preview', () => {
  assert.match(assessment, /<PatientContextCard/);
  assert.match(assessment, /name=\{patientName \?\? patientNameFromAnswers\(answers\)\}/);
  assert.match(assessment, /phase=\{registration \? 'cadastro' : 'avaliacao'\}/);
  assert.match(card, /Paciente de demonstração/);
  assert.match(card, /EM ANDAMENTO/);
  assert.match(card, /Rascunho local/);
  assert.match(card, /Avaliação fisioterapêutica/);
  assert.match(card, /patientSummaryFromAnswers\(answers\)/);
  assert.match(card, /O nome e os dados do paciente aparecem aqui assim que forem preenchidos/);
  assert.doesNotMatch(card, /AsyncStorage|SecureStore|fetch\(|salvar no banco/);
});
