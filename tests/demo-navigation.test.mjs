import test from 'node:test';
import assert from 'node:assert/strict';
import {
  demoNavigation,
  isAssessmentStage,
  isNavSelected,
  navLabelFor,
  profileReturnScreen,
  screenAfterNavPress,
} from '../src/demo/navigation.ts';

const ioniconsGlyphs = new Set([
  'home-outline', 'person-outline', 'star-outline', 'cube-outline', 'settings-outline',
]);

test('navbar exposes exactly the five demo destinations in order', () => {
  assert.deepEqual(demoNavigation.map(item => item.id), [
    'inicio', 'pacientes', 'avaliacoes', 'historico', 'configuracoes',
  ]);
  assert.deepEqual(demoNavigation.map(item => item.label), [
    'Início', 'Pacientes', 'Avaliações', 'Histórico', 'Ajustes',
  ]);
});

test('last destination is renamed to Ajustes without changing its stable id', () => {
  const ajustes = demoNavigation[4];
  assert.equal(ajustes.id, 'configuracoes');
  assert.equal(ajustes.label, 'Ajustes');
  assert.equal(navLabelFor('configuracoes'), 'Ajustes');
  assert.equal(demoNavigation.some(item => item.label === 'Configurações'), false);
});

test('selection follows the pressed destination and rejects unknown ids', () => {
  const start = 'inicio';
  const afterPress = screenAfterNavPress(start, 'avaliacoes');
  assert.equal(afterPress, 'avaliacoes');
  assert.equal(isNavSelected(afterPress, 'avaliacoes'), true);
  assert.equal(isNavSelected(afterPress, 'inicio'), false);
  assert.equal(screenAfterNavPress(start, 'inexistente'), start);
});

test('profile returns to the destination it was opened from', () => {
  assert.equal(profileReturnScreen('avaliacoes'), 'avaliacoes');
  assert.equal(profileReturnScreen('historico'), 'historico');
  assert.equal(profileReturnScreen('perfil'), 'inicio');
  assert.equal(profileReturnScreen('novo-paciente'), 'novo-paciente');
  assert.equal(demoNavigation.some(item => item.id === 'perfil'), false);
  assert.equal(demoNavigation.some(item => item.id === 'novo-paciente'), false);
  assert.equal(demoNavigation.some(item => item.id === 'escolher-modulo'), false);
  assert.equal(demoNavigation.some(item => item.id === 'termos'), false);
});

test('module choice and terms highlight Avaliações without becoming tabs', () => {
  assert.equal(isAssessmentStage('escolher-modulo'), true);
  assert.equal(isAssessmentStage('termos'), true);
  assert.equal(isAssessmentStage('inicio'), false);
});

test('every tab has a visible accessible label and a Figma-matching outline glyph', () => {
  for (const item of demoNavigation) {
    assert.ok(item.label.length > 0, 'Missing label for ' + item.id);
    assert.match(item.label, /^[^\p{Extended_Pictographic}]+$/u, 'Emoji found in label: ' + item.label);
    assert.ok(ioniconsGlyphs.has(item.icon), 'Unknown icon: ' + item.icon);
  }
  assert.deepEqual(demoNavigation.map(item => item.icon), [
    'home-outline', 'person-outline', 'star-outline', 'cube-outline', 'settings-outline',
  ]);
});
