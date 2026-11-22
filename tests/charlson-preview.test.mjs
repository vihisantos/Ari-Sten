import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('src/assessment/charlson.ts');
const ui = read('src/components/CharlsonPreview.tsx');
const nav = read('src/components/AssessmentPreview.tsx');

test('source holds exact age bands including documented inconsistency', () => {
  const bands = ['0 – 49 anos', '50 – 59 anos', '60 – 69 anos', '70 – 79 anos', '80 – 89 anos', '90 – 89 anos'];
  for (const label of bands) assert.ok(source.includes(label));
  assert.match(source, /sourceInconsistent: true/);
  assert.match(source, /clinicalScoringEnabled: false/);
  assert.match(ui, /Intervalo inconsistente no original/);
});
test('source holds all 18 Charlson clinical conditions and weights', () => {
  assert.equal((source.match(/\{ label: '[^']+', weight: [1236] \}/g) ?? []).length, 18);
  for (const label of ['Infarto do miocárdio', 'Doença do fígado severa ou moderada', 'Tumor maligno, metástase', 'SIDA']) assert.ok(source.includes(label));
  assert.match(ui, /charlsonConditions.map/);
});
test('section navigation has no clinical write or score calculations', () => {
  assert.match(nav, /charlsonSections.map\(section/);
  assert.match(nav, /<CharlsonPreview scheme=\{scheme\} sectionId=\{cursor.itemId\}/);
  assert.match(nav, /jumpTo\(previewProtocol, 'charlson', section.id\)/);
  assert.doesNotMatch(ui, /TextInput|saveAssessmentAnswer|createPatient|supabase|fetch\(/);
  assert.match(ui, /Prévia sem seleção de doenças, cálculo de escore ou registro de pacientes/);
});
