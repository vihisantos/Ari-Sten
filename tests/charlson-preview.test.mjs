import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('src/assessment/charlson.ts');
const ui = read('src/components/CharlsonPreview.tsx');
const demo = read('src/demo/DemoAssessment.tsx');
const nav = read('src/components/AssessmentPreview.tsx');

test('age groups are mapped automatically from the registered patient age', () => {
  for (const label of ['0 – 49 anos', '50 – 59 anos', '60 – 69 anos', '70 – 79 anos', '80 – 89 anos', '90 – 99 anos']) {
    assert.ok(source.includes(label));
  }
  assert.match(source, /charlsonAgeGroupFor/);
  assert.match(ui, /charlsonAgeGroupFor\(age\)/);
  assert.match(demo, /ageFromBirthDate\(answers\['socio-q04'\]\)/);
  assert.doesNotMatch(demo, /kind: 'radio'[\s\S]{0,180}Grupo etário/);
});

test('all 18 Charlson reference conditions remain grouped by their original weights', () => {
  assert.equal((source.match(/\{ label: '[^']+', weight: [1236] \}/g) ?? []).length, 18);
  for (const weight of [1, 2, 3, 6]) assert.ok(source.includes(`weight: ${weight}`));
  assert.match(source, /charlsonConditionsByWeight/);
  assert.match(ui, /charlsonConditionsByWeight\.map/);
});

test('Charlson reference does not mark diagnoses or calculate a clinical total', () => {
  assert.match(demo, /reference: 'charlson'/);
  assert.match(demo, /<CharlsonPreview scheme=\{scheme\} age=/);
  assert.match(ui, /não doenças atribuídas ao paciente/);
  assert.match(ui, /não calcula pontuação clínica total/);
  assert.doesNotMatch(demo, /charlsonConditions\.map|kind: 'check'[\s\S]{0,160}Condições clínicas/);
  assert.match(nav, /<CharlsonPreview scheme=\{scheme\} age=/);
});
