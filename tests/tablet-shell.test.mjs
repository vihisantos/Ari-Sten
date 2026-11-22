import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import { URL } from 'node:url';

const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
const config = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));

test('tablet app supports navigation and responsive breakpoints', () => {
  for (const label of ['Início', 'Pacientes', 'Avaliações', 'Histórico', 'Configurações']) {
    assert.ok(app.includes(label), 'Missing screen: ' + label);
  }
  assert.match(app, /useWindowDimensions/);
  assert.match(app, /width >= 800/);
  assert.match(app, /setScreen/);
});

test('interface uses the transparent official PNG and stores no clinical data yet', () => {
  assert.match(app, /ari-sten-mark-original\.png/);
  assert.match(app, /Nenhum paciente cadastrado/);
  assert.match(app, /Nenhuma informação clínica está sendo salva/);
  assert.ok(!app.includes('AsyncStorage') && !app.includes('supabase'));
});

test('adaptive icon points to official PNG', () => {
  const path = config.expo.android.adaptiveIcon.foregroundImage;
  assert.equal(path, './assets/branding/ari-sten-mark-original.png');
  assert.equal(config.expo.android.adaptiveIcon.backgroundColor, '#003A4A');
  assert.ok(statSync(new URL('.' + path.slice(1), new URL('../', import.meta.url))).size > 0);
});
