import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAnswer,
  applyTextAnswer,
  buildLayout,
  cursorForModuleSection,
  cursorForSection,
  fieldWeight,
  isFirstCursor,
  isLastCursor,
  nextCursor,
  paginateFields,
  previousCursor,
  progressFor,
  toggleChoiceAnswer,
} from '../src/demo/assessment-flow.ts';

const text = (id) => ({ kind: 'text', id, label: id, placeholder: 'demo', keyboard: 'default', helper: 'demo' });
const radio = (id, count) => ({ kind: 'radio', id, label: id, options: Array.from({ length: count }, (_, i) => `op${i + 1}`), helper: 'demo' });
const check = (id, count) => ({ kind: 'check', id, label: id, options: Array.from({ length: count }, (_, i) => `op${i + 1}`), helper: 'demo' });
const reference = (id) => ({ kind: 'reference', id, reference: id });

test('typing replaces only the edited fictional answer without mutating state', () => {
  const before = { 'q-1': 'resposta antiga', 'q-2': 'outra resposta' };
  const after = applyTextAnswer(before, 'q-1', 'resposta nova');
  assert.deepEqual(after, { 'q-1': 'resposta nova', 'q-2': 'outra resposta' });
  assert.equal(before['q-1'], 'resposta antiga');
  assert.notEqual(after, before);
  assert.deepEqual(applyAnswer(before, 'q-3', ['A', 'B']), { ...before, 'q-3': ['A', 'B'] });
});

test('single choice replaces the value and multiple choice toggles both directions', () => {
  const before = { radio: 'op1', check: ['op1'] };
  const afterRadio = toggleChoiceAnswer(before, radio('radio', 3), 'op2');
  assert.equal(afterRadio.radio, 'op2');
  assert.deepEqual(afterRadio.check, ['op1']);

  const added = toggleChoiceAnswer(before, check('check', 3), 'op2');
  assert.deepEqual(added.check, ['op1', 'op2']);
  const removed = toggleChoiceAnswer(added, check('check', 3), 'op1');
  assert.deepEqual(removed.check, ['op2']);
  assert.deepEqual(before.check, ['op1']);
});

test('Nenhum is exclusive in the known-diagnoses checklist and can be cleared', () => {
  const diagnoses = { kind: 'check', id: 'socio-q18', label: 'Diagnósticos', options: ['Hipertensão', 'Diabetes', 'Nenhum'], helper: 'demo' };
  const selectedNone = toggleChoiceAnswer({}, diagnoses, 'Nenhum');
  assert.deepEqual(selectedNone['socio-q18'], ['Nenhum']);
  const selectedDiagnosis = toggleChoiceAnswer(selectedNone, diagnoses, 'Diabetes');
  assert.deepEqual(selectedDiagnosis['socio-q18'], ['Diabetes']);
  const selectedMultiple = toggleChoiceAnswer(selectedDiagnosis, diagnoses, 'Hipertensão');
  assert.deepEqual(selectedMultiple['socio-q18'], ['Diabetes', 'Hipertensão']);
  const cleared = toggleChoiceAnswer(selectedMultiple, diagnoses, 'Nenhum');
  assert.deepEqual(cleared['socio-q18'], ['Nenhum']);
  assert.deepEqual(toggleChoiceAnswer(cleared, diagnoses, 'Nenhum')['socio-q18'], []);
});

test('field weights keep heavy original references and long checklists on their own frame', () => {
  assert.equal(fieldWeight(text('a')), 1);
  assert.equal(fieldWeight(radio('b', 4)), 1);
  assert.equal(fieldWeight(radio('c', 5)), 2);
  assert.equal(fieldWeight(check('d', 5)), 2);
  assert.equal(fieldWeight(check('e', 7)), Number.POSITIVE_INFINITY);
  assert.equal(fieldWeight(reference('f')), Number.POSITIVE_INFINITY);
});

test('frames batch several fields per page without reordering the original sequence', () => {
  const fields = [text('a'), text('b'), text('c'), text('d'), text('e')];
  const pages = paginateFields(fields, 3);
  assert.deepEqual(pages.map(page => page.fields.map(field => field.id)), [['a', 'b', 'c'], ['d', 'e']]);
  assert.deepEqual(pages.flatMap(page => page.fields).map(field => field.id), fields.map(field => field.id));
  assert.equal(pages[0].id, 'a');
  assert.equal(pages[1].id, 'd');
});

test('frame size adapts to tablet width while preserving order', () => {
  const fields = [text('a'), text('b'), text('c'), text('d'), text('e')];
  assert.equal(paginateFields(fields, 3).length, 2);
  assert.equal(paginateFields(fields, 5).length, 1);
});

test('long choice lists and references never share a frame with unrelated questions', () => {
  const fields = [text('a'), radio('b', 6), check('c', 9), reference('d'), text('e')];
  const pages = paginateFields(fields, 3);
  assert.deepEqual(pages.map(page => page.fields.map(field => field.id)), [['a', 'b'], ['c'], ['d'], ['e']]);
  assert.equal(paginateFields([], 3).length, 1);
  assert.deepEqual(paginateFields([], 3)[0].fields, []);
});

test('buildLayout keeps section order and exposes one frame for empty development sections', () => {
  const sections = [
    { id: 's1', title: 'Primeira', fields: [text('a'), text('b'), text('c'), text('d')] },
    { id: 's2', title: 'Segunda', fields: [], development: true },
  ];
  const layout = buildLayout(sections, 3);
  assert.deepEqual(layout.map(section => section.id), ['s1', 's2']);
  assert.deepEqual(layout.map(section => section.totalFields), [4, 0]);
  assert.deepEqual(layout[0].pages.map(page => page.fields.length), [3, 1]);
  assert.equal(layout[1].pages.length, 1);
  assert.equal(layout[1].development, true);
});

const layouts = buildLayout([
  { id: 's1', title: 'Primeira', fields: [text('a'), text('b'), text('c')] },
  { id: 's2', title: 'Segunda', fields: [text('d'), text('e'), text('f')] },
], 2);

test('Continuar walks frames, then sections, then modules and stops at the end', () => {
  const path = [];
  let cursor = { moduleIndex: 0, sectionIndex: 0, pageIndex: 0 };
  for (let step = 0; step < 12; step += 1) {
    const next = nextCursor(cursor, layouts, 2);
    path.push(next);
    if (next === cursor) break;
    cursor = next;
  }
  assert.deepEqual(path, [
    { moduleIndex: 0, sectionIndex: 0, pageIndex: 1 },
    { moduleIndex: 0, sectionIndex: 1, pageIndex: 0 },
    { moduleIndex: 0, sectionIndex: 1, pageIndex: 1 },
    { moduleIndex: 1, sectionIndex: 0, pageIndex: 0 },
    { moduleIndex: 1, sectionIndex: 0, pageIndex: 1 },
    { moduleIndex: 1, sectionIndex: 1, pageIndex: 0 },
    { moduleIndex: 1, sectionIndex: 1, pageIndex: 1 },
    { moduleIndex: 1, sectionIndex: 1, pageIndex: 1 },
  ]);
});

test('Voltar reverses the exact navigation path and stops at the beginning', () => {
  const start = { moduleIndex: 0, sectionIndex: 0, pageIndex: 0 };
  const end = { moduleIndex: 1, sectionIndex: 1, pageIndex: 1 };
  const path = [];
  let cursor = end;
  for (let step = 0; step < 12; step += 1) {
    const previous = previousCursor(cursor, layouts);
    path.push(previous);
    if (previous === cursor) break;
    cursor = previous;
  }
  assert.deepEqual(path, [
    { moduleIndex: 1, sectionIndex: 1, pageIndex: 0 },
    { moduleIndex: 1, sectionIndex: 0, pageIndex: 1 },
    { moduleIndex: 1, sectionIndex: 0, pageIndex: 0 },
    start,
    start,
  ]);
  assert.deepEqual(previousCursor(start, layouts), start);
});

test('direct index jumps reset the frame and preserve the module', () => {
  assert.deepEqual(cursorForSection({ moduleIndex: 1, sectionIndex: 0, pageIndex: 1 }, 1),
    { moduleIndex: 1, sectionIndex: 1, pageIndex: 0 });
  assert.deepEqual(cursorForModuleSection(4, 2), { moduleIndex: 4, sectionIndex: 2, pageIndex: 0 });
});

test('boundaries and progress reflect frames as well as sections', () => {
  const start = { moduleIndex: 0, sectionIndex: 0, pageIndex: 0 };
  const end = { moduleIndex: 1, sectionIndex: 1, pageIndex: 1 };
  assert.equal(isFirstCursor(start), true);
  assert.equal(isFirstCursor({ ...start, pageIndex: 1 }), false);
  assert.equal(isLastCursor(end, layouts, 2), true);
  assert.equal(isLastCursor({ ...end, moduleIndex: 0 }, layouts, 2), false);

  const values = [
    progressFor(start, layouts, 2),
    progressFor({ moduleIndex: 0, sectionIndex: 0, pageIndex: 1 }, layouts, 2),
    progressFor({ moduleIndex: 0, sectionIndex: 1, pageIndex: 0 }, layouts, 2),
    progressFor(end, layouts, 2),
  ];
  assert.deepEqual(values, [...values].sort((a, b) => a - b));
  assert.equal(values[0], 0);
  assert.equal(values[values.length - 1], 100);
});
