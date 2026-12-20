import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { answeredProgressForSections } from '../src/demo/assessment-flow.ts';
import { URL } from 'node:url';
import {
  demoCursorAtModule,
  firstDemoCursor,
  resolveStrokes,
  withDrawing,
} from '../src/demo/assessment-progress.ts';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const shell = read('src/demo/AppDemo.tsx');
const assessment = read('src/demo/DemoAssessment.tsx');
const canvas = read('src/components/FreehandCanvas.tsx');
const trail = read('src/components/VisuospatialTrail.tsx');
const cube = read('src/components/VisuospatialCube.tsx');

test('session cursor helpers start a module without mutating the resumed position', () => {
  assert.deepEqual(firstDemoCursor, { moduleIndex: 0, sectionIndex: 0, pageIndex: 0 });
  const resumed = { moduleIndex: 4, sectionIndex: 2, pageIndex: 1 };
  assert.deepEqual(demoCursorAtModule(7), { moduleIndex: 7, sectionIndex: 0, pageIndex: 0 });
  assert.deepEqual(resumed, { moduleIndex: 4, sectionIndex: 2, pageIndex: 1 });
});

test('module percentage counts answered questions and only active conditional follow-ups', () => {
  const otherField = { kind: 'text', id: 'other-detail', label: 'Outro diagnóstico', placeholder: '', keyboard: 'default', helper: '' };
  const sections = [{
    id: 'diagnoses',
    title: 'Diagnósticos',
    fields: [
      { kind: 'text', id: 'name', label: 'Nome', placeholder: '', keyboard: 'default', helper: '' },
      { kind: 'check', id: 'diagnoses', label: 'Diagnósticos', options: ['Nenhum', 'Outro(s)'], helper: '',
        reveals: [{ option: 'Outro(s)', field: otherField }] },
    ],
  }];
  assert.equal(answeredProgressForSections(sections, { name: 'Paciente', diagnoses: ['Nenhum'] }), 100);
  assert.equal(answeredProgressForSections(sections, { name: 'Paciente', diagnoses: ['Outro(s)'] }), 67);
  assert.equal(answeredProgressForSections(sections, { name: 'Paciente', diagnoses: ['Outro(s)'], 'other-detail': 'Asma' }), 100);
});

test('drawings merge by exercise key and accept functional updates', () => {
  const first = [{ points: [{ x: 1.25, y: 2.75 }] }];
  const empty = {};
  const withTrail = withDrawing(empty, 'moca-trilha', first);
  assert.deepEqual(withTrail, { 'moca-trilha': first });
  assert.deepEqual(empty, {});
  assert.equal(withDrawing(withTrail, 'moca-trilha', first), withTrail);
  assert.deepEqual(Object.keys(withDrawing(withTrail, 'moca-cubo', [{ points: [] }])),
    ['moca-trilha', 'moca-cubo']);

  const next = [{ points: [{ x: 9.5, y: 8.25 }] }];
  assert.deepEqual(resolveStrokes(first, next), next);
  assert.deepEqual(resolveStrokes(first, current => [...current, ...next]), [...first, ...next]);
});

test('leaving a tab keeps the cursor and raw drawings in the session', () => {
  assert.match(shell, /useState<DemoCursor>\(firstDemoCursor\)/);
  assert.match(shell, /useState<DemoDrawings>\(\{\}\)/);
  assert.match(shell, /function updateDrawing\(key: string, update: StrokeUpdate\)/);
  assert.match(shell, /resolveStrokes\(current\[key\] \?\? \[\], update\)/);
  assert.match(shell, /cursor=\{screen === 'novo-paciente' \? registrationCursor : assessmentCursor\}/);
  assert.match(shell, /onCursorChange=\{screen === 'novo-paciente' \? setRegistrationCursor : updateAssessmentCursor\}/);
  assert.match(shell, /drawings=\{drawings\}/);
  assert.match(shell, /onDrawingChange=\{updateDrawing\}/);
  assert.doesNotMatch(shell, /AsyncStorage|SecureStore|expo-sqlite|fetch\(/);
});

test('new patient, new module and restart clear progress; returning to a tab does not', () => {
  assert.match(shell, /function openNewPatient\(\)[\s\S]*?setRegistrationCursor\(firstDemoCursor\)[\s\S]*?setAssessmentCursor\(firstDemoCursor\)[\s\S]*?setDrawings\(\{\}\)/);
  assert.match(shell, /function chooseModule\(index: number\)[\s\S]*?const resumeCursor = moduleCursors\[index\] \?\? demoCursorAtModule\(index\)[\s\S]*?setAssessmentCursor\(resumeCursor\)[\s\S]*?setDrawings\(\{\}\)/);
  assert.match(shell, /function finishRegistration[\s\S]*?setAssessmentCursor\(firstDemoCursor\)[\s\S]*?setDrawings\(\{\}\)/);
  assert.match(shell, /function restartAssessment\(\)[\s\S]*?setAssessmentCursor\(demoCursorAtModule\(assessmentStartModule\)\)[\s\S]*?setModuleCursors\(\{\}\)[\s\S]*?setDrawings\(\{\}\)/);
});

test('DemoAssessment renders the session cursor instead of owning one', () => {
  assert.doesNotMatch(assessment, /useState<DemoCursor>/);
  assert.match(assessment, /onCursorChange\(nextCursor\(safeCursor, layouts, moduleCount\)\)/);
  assert.match(assessment, /onCursorChange\(previousCursor\(safeCursor, layouts\)\)/);
  assert.match(assessment, /onCursorChange\(cursorForSection\(safeCursor, index\)\)/);
  assert.match(assessment, /onCursorChange\(cursorForModuleSection\(module, targetSection\)\)/);
  assert.match(assessment, /onCursorChange\(\{ \.\.\.safeCursor, pageIndex: index \}\)/);
  assert.match(assessment, /strokes: drawings\[field\.id\] \?\? \[\]/);
  assert.match(assessment, /onStrokesChange: \(update: StrokeUpdate\) => onDrawingChange\(field\.id, update\)/);
});

test('both canvases hand raw points back to the session', () => {
  assert.match(canvas, /strokes: sessionStrokes/);
  assert.match(canvas, /const strokes = sessionStrokes \?\? localStrokes/);
  assert.match(canvas, /if \(onStrokesChange\) \{[\s\S]*?onStrokesChange\(update\)/);
  for (const source of [trail, cube]) {
    assert.match(source, /strokes=\{strokes\}/);
    assert.match(source, /onStrokesChange=\{onStrokesChange\}/);
  }
  assert.doesNotMatch(canvas, /Math\.round|toFixed|snap|interpol/);
});
