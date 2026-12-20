import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { isAssessmentStage } from '../src/demo/navigation.ts';
import { canFinishTerms } from '../src/demo/patient-flow.ts';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const shell = read('src/demo/AppDemo.tsx');
const pickerData = read('src/demo/module-picker.ts');
const picker = read('src/demo/ModulePicker.tsx');
const terms = read('src/demo/DemoTerms.tsx');
const assessment = read('src/demo/DemoAssessment.tsx');

test('module picker follows the 12 original modules and starts from any card', () => {
  assert.match(pickerData, /assessmentModules\.map/);
  for (const id of [
    'sociodemografico', 'moca', 'charlson', 'mna', 'whoqol-old', 'sppb',
    'preensao-palmar', 'tug', 'gds', 'lawton', 'silhuetas', 'katz',
  ]) {
    assert.ok(pickerData.includes(id), 'Missing module card: ' + id);
  }
  assert.match(pickerData, /export function remainingModulesCount/);
  assert.match(picker, /Por onde vamos começar\?/);
  assert.match(picker, /demoModuleChoices\.map/);
  assert.match(picker, /Começar no módulo/);
  assert.match(picker, /onSelect\(choice\.index\)/);
  assert.doesNotMatch(picker, /[\p{Extended_Pictographic}]/u);
});

test('choosing a module starts there and keeps the original sequence to the end', () => {
  assert.match(shell, /function chooseModule\(index: number\)/);
  assert.match(shell, /setAssessmentStartModule\(index\)/);
  assert.match(shell, /demoModuleChoices\[index\]/);
  assert.match(shell, /onChooseModule=\{chooseModule\}/);
  assert.match(assessment, /startModuleIndex = 0/);
  assert.match(assessment, /nextCursor\(safeCursor, layouts, moduleCount\)/);
  assert.match(assessment, /isLastCursor\(safeCursor, layouts, moduleCount\)/);
  assert.match(assessment, /onComplete\?\.\(\)/);
});

test('closing terms require two explicit confirmations before finishing', () => {
  assert.equal(canFinishTerms([false, false]), false);
  assert.equal(canFinishTerms([true, false]), false);
  assert.equal(canFinishTerms([false, true]), false);
  assert.equal(canFinishTerms([true, true]), true);
  assert.match(terms, /Termos e encerramento/);
  assert.match(terms, /canFinishTerms\(confirmations\)/);
  assert.match(terms, /accessibilityRole="checkbox"/);
  assert.match(terms, /disabled=\{!ready\}/);
  assert.match(terms, /Concluir avaliação/);
  assert.doesNotMatch(terms, /[\p{Extended_Pictographic}]/u);
});

test('assessment stages stay under the Avaliações tab without new tabs', () => {
  assert.equal(isAssessmentStage('escolher-modulo'), true);
  assert.equal(isAssessmentStage('termos'), true);
  assert.equal(isAssessmentStage('avaliacoes'), true);
  assert.equal(isAssessmentStage('pacientes'), false);
  assert.match(shell, /screen === 'termos'/);
  assert.match(shell, /<DemoTerms/);
  assert.match(shell, /<ModulePicker/);
  assert.match(shell, /onFinishAssessment=\{finishAssessment\}/);
  assert.match(shell, /Concluída • termos aceitos/);
});
