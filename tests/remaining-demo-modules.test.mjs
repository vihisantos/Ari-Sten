import test from 'node:test';
import assert from 'node:assert/strict';
import { gdsItems, lawtonItems, katzAreas, remainingDemoSections, lawtonOptions, tugSteps } from '../src/demo/remaining-modules.ts';
import { buildLayout, toggleChoiceAnswer } from '../src/demo/assessment-flow.ts';

test('remaining demo catalogs preserve source counts and response ordering', () => {
  assert.equal(gdsItems.length, 15);
  assert.equal(lawtonItems.length, 9);
  assert.equal(katzAreas.length, 6);
  assert.deepEqual(lawtonOptions, ['Sem ajuda', 'Com ajuda parcial', 'Não consegue']);
  assert.ok(katzAreas.every(area => area.options.length === 3 && area.instruction.length > 0));
  assert.equal(tugSteps.length, 5);
});
test('all five remaining modules have unique, editable demo fields in document order', () => {
  const expected = { 'preensao-palmar': 6, tug: 1, gds: 15, lawton: 9, katz: 6 };
  const ids = [];
  for (const [id, count] of Object.entries(expected)) {
    const sections = remainingDemoSections[id];
    const fields = sections.flatMap(section => section.fields);
    assert.equal(fields.length, count);
    assert.ok(fields.every(field => field.kind === 'text' || field.kind === 'radio'));
    ids.push(...fields.map(field => field.id));
    for (const budget of [3, 5]) {
      assert.deepEqual(buildLayout(sections, budget).flatMap(section => section.pages.flatMap(page => page.fields.map(field => field.id))), fields.map(field => field.id));
    }
  }
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(remainingDemoSections['preensao-palmar'][0].fields.map(field => field.id), ['preensao-direita-1','preensao-esquerda-1','preensao-direita-2','preensao-esquerda-2','preensao-direita-3','preensao-esquerda-3']);
});
test('GDS responses are stored without any automatic scoring', () => {
  const field = remainingDemoSections.gds[0].fields[0];
  assert.deepEqual(toggleChoiceAnswer({}, field, 'Sim'), { 'gds-q01': 'Sim' });
  assert.deepEqual(toggleChoiceAnswer({ 'gds-q01': 'Sim' }, field, 'Não'), { 'gds-q01': 'Não' });
});
