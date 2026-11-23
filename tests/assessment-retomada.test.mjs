import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import {
  clampCursorToLayouts,
  clampCursorToModules,
  clampIndex,
  clampScrollOffset,
  describeProgress,
  reconcileCursorAfterLayoutChange,
} from '../src/demo/assessment-progress.ts';
import { buildLayout } from '../src/demo/assessment-flow.ts';
import {
  isProgressScreen,
  isScrollResumeTransition,
  isTemporaryExitScreen,
} from '../src/demo/navigation.ts';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const shell = read('src/demo/AppDemo.tsx');
const assessment = read('src/demo/DemoAssessment.tsx');
const picker = read('src/demo/ModulePicker.tsx');

const fields = Array.from({ length: 7 }, (_, index) => ({
  kind: 'text',
  id: `campo-${index + 1}`,
  label: `Campo ${index + 1}`,
  placeholder: '',
  keyboard: 'default',
  helper: '',
}));
const sections = [{ id: 'visuoespacial', title: 'Visuoespacial', fields }];
const phoneLayout = buildLayout(sections, 3);
const tabletLayout = buildLayout(sections, 5);

test('short and long frames are rebuilt from the same fields on each layout', () => {
  assert.deepEqual(phoneLayout[0].pages.map(page => page.fields.length), [3, 3, 1]);
  assert.deepEqual(tabletLayout[0].pages.map(page => page.fields.length), [5, 2]);
  assert.deepEqual(phoneLayout[0].pages.flatMap(page => page.fields.map(field => field.id)).slice(-1), ['campo-7']);
  assert.deepEqual(tabletLayout[0].pages[1].fields.map(field => field.id), ['campo-6', 'campo-7']);
});

test('saved section and frame are clamped before rendering', () => {
  assert.equal(clampIndex(-4, 3), 0);
  assert.equal(clampIndex(99, 3), 2);
  assert.equal(clampIndex(Number.NaN, 3), 0);
  assert.equal(clampIndex(5, 0), 0);

  const invalid = { moduleIndex: 99, sectionIndex: 9, pageIndex: 12 };
  assert.deepEqual(clampCursorToLayouts(invalid, phoneLayout),
    { moduleIndex: 99, sectionIndex: 0, pageIndex: 2 });
  assert.deepEqual(clampCursorToModules(invalid, 12),
    { moduleIndex: 11, sectionIndex: 9, pageIndex: 12 });
  assert.deepEqual(invalid, { moduleIndex: 99, sectionIndex: 9, pageIndex: 12 });
});

test('rotation follows the visible field instead of only the frame number', () => {
  const phoneCursor = { moduleIndex: 4, sectionIndex: 0, pageIndex: 2 };
  const reconciled = reconcileCursorAfterLayoutChange(
    phoneCursor,
    tabletLayout,
    ['campo-7'],
  );
  assert.deepEqual(reconciled, { moduleIndex: 4, sectionIndex: 0, pageIndex: 1 });
  assert.deepEqual(phoneCursor, { moduleIndex: 4, sectionIndex: 0, pageIndex: 2 });

  const unknown = reconcileCursorAfterLayoutChange(phoneCursor, tabletLayout, ['fora-do-indice']);
  assert.deepEqual(unknown, { moduleIndex: 4, sectionIndex: 0, pageIndex: 1 });
  assert.deepEqual(
    reconcileCursorAfterLayoutChange(phoneCursor, tabletLayout, []),
    { moduleIndex: 4, sectionIndex: 0, pageIndex: 1 },
  );
});

test('progress cards describe module, section and frame with fictional data only', () => {
  assert.deepEqual(
    describeProgress('MoCA', phoneLayout, { moduleIndex: 0, sectionIndex: 0, pageIndex: 2 }),
    {
      module: 'MoCA',
      section: 'Visuoespacial',
      frame: 3,
      frames: 3,
      label: 'MoCA • Visuoespacial • Quadro 3 de 3',
    },
  );
  assert.equal(
    describeProgress('MoCA', tabletLayout, { moduleIndex: 0, sectionIndex: 0, pageIndex: 9 })?.frame,
    2,
  );
});

test('only a return from a non-progress tab restores the saved scroll', () => {
  assert.equal(isProgressScreen('avaliacoes'), true);
  assert.equal(isProgressScreen('novo-paciente'), true);
  assert.equal(isProgressScreen('pacientes'), false);
  assert.equal(isProgressScreen('escolher-modulo'), false);
  assert.equal(isTemporaryExitScreen('pacientes'), true);
  assert.equal(isTemporaryExitScreen('perfil'), true);
  assert.equal(isTemporaryExitScreen('escolher-modulo'), false);
  assert.equal(isTemporaryExitScreen('termos'), false);
  assert.equal(isScrollResumeTransition('pacientes', 'avaliacoes'), true);
  assert.equal(isScrollResumeTransition('configuracoes', 'novo-paciente'), true);
  assert.equal(isScrollResumeTransition('perfil', 'avaliacoes'), true);
  assert.equal(isScrollResumeTransition('avaliacoes', 'pacientes'), false);
  assert.equal(isScrollResumeTransition('avaliacoes', 'termos'), false);
  assert.equal(isScrollResumeTransition('escolher-modulo', 'avaliacoes'), false);
  assert.equal(isScrollResumeTransition('termos', 'avaliacoes'), false);
});

test('scroll restoration waits for a measured layout and stays inside its bounds', () => {
  assert.equal(clampScrollOffset(500, 1200, 700), 500);
  assert.equal(clampScrollOffset(900, 1200, 700), 500);
  assert.equal(clampScrollOffset(-20, 1200, 700), 0);
  assert.equal(clampScrollOffset(500, 0, 700), null);
  assert.equal(clampScrollOffset(500, 1200, 0), null);
  assert.equal(clampScrollOffset(Number.NaN, 1200, 700), null);
});

test('shell records scroll on tab exit and restores only after layout is known', () => {
  assert.match(shell, /isScrollResumeTransition\(previousScreen\.current, screen\)/);
  assert.match(shell, /pendingScrollRestore\.current = true;/);
  assert.match(shell, /contentHeight\.current = 0;/);
  assert.match(shell, /viewportHeight\.current = 0;/);
  assert.match(shell, /onScroll=\{handleScroll\}/);
  assert.match(shell, /onLayout=\{handleViewportLayout\}/);
  assert.match(shell, /onContentSizeChange=\{handleContentSizeChange\}/);
  assert.match(shell, /onLayout=\{handleContentLayout\}/);
  assert.match(shell, /clampScrollOffset\(savedScrollY\.current, contentHeight\.current, viewportHeight\.current\)/);
  assert.match(shell, /requestAnimationFrame\(\(\) => \{[\s\S]*?scrollTo\(\{ y, animated: false \}\)/);
  assert.match(shell, /if \(!isProgressScreen\(screen\) \|\| pendingScrollRestore\.current\) return;/);
  assert.match(shell, /function resumeFromPicker\(\)[\s\S]*?pendingScrollRestore\.current = true;[\s\S]*?setScreen\('avaliacoes'\)/);
  assert.match(shell, /onResume=\{inProgress \? onResumeFromPicker : undefined\}/);
  assert.doesNotMatch(shell, /AsyncStorage|SecureStore|expo-sqlite|fetch\(/);
});

test('Avaliações shows a discreet resume card only while an assessment is open', () => {
  assert.match(shell, /const inProgress = Boolean\(currentPatient && assessmentStarted && !assessmentDone\)/);
  assert.match(shell, /accessibilityLabel="Retomar avaliação em andamento"/);
  assert.match(shell, /Continuar avaliação/);
  assert.match(shell, /progressInfo\?\.label \?\? 'Módulo inicial'/);
  assert.match(shell, /accessibilityLabel="Ir para o quadro atual"/);
  assert.match(shell, /Nenhuma avaliação em andamento/);
  assert.match(shell, /if \(!inProgress\) \{[\s\S]*?Nenhuma avaliação em andamento/);
  assert.match(shell, /resumeLabel=\{inProgress \? progressInfo\?\.label \?\? null : null\}/);
});

test('module picker repeats the resume indicator without creating a new assessment', () => {
  assert.match(picker, /resumeLabel\?: string \| null/);
  assert.match(picker, /onResume\?: \(\) => void/);
  assert.match(picker, /resumeLabel && onResume \?/);
  assert.match(picker, /Avaliação em andamento/);
  assert.match(picker, /Continuar avaliação/);
  assert.match(picker, /\{resumeLabel\}/);
  assert.match(picker, /onPress=\{onResume\}/);
  assert.match(picker, /Voltar para a avaliação em andamento/);
  assert.doesNotMatch(picker, /[\p{Extended_Pictographic}]/u);
});

test('rotation guards use safe cursors and keep answers and drawings untouched', () => {
  assert.match(assessment, /clampCursorToModules\(cursor, moduleCount\)/);
  assert.match(assessment, /clampCursorToLayouts\(moduleSafeCursor, layouts\)/);
  assert.match(assessment, /reconcileCursorAfterLayoutChange\(cursor, layouts, visibleFieldIds\.current\)/);
  assert.match(assessment, /lastBudget\.current === budget/);
  assert.match(assessment, /sameCursor\(safe, cursor\)/);
  assert.match(assessment, /visibleFieldIds\.current = page\?\.fields\.map/);
  assert.match(assessment, /nextCursor\(safeCursor, layouts, moduleCount\)/);
  assert.match(assessment, /previousCursor\(safeCursor, layouts\)/);
  assert.match(assessment, /cursorForSection\(safeCursor, index\)/);
  assert.match(assessment, /onCursorChange\(\{ \.\.\.safeCursor, pageIndex: index \}\)/);
  assert.match(assessment, /strokes: drawings\[field\.id\] \?\? \[\]/);
  assert.doesNotMatch(assessment, /AsyncStorage|SecureStore|expo-sqlite|localStorage/);
});
