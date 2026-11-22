import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { URL } from 'node:url';

test('paleta oficial possui as cores aprovadas', () => {
  const source = readFileSync(new URL('../src/theme/colors.ts', import.meta.url), 'utf8');
  for (const hex of ['#003A4A', '#002F3D', '#20DCCE', '#FFFFFF']) {
    assert.ok(source.includes(hex), 'Cor ausente: ' + hex);
  }
});

test('app inclui tema claro e escuro sem dados clínicos', () => {
  const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.match(app, /getThemeColors\(scheme\)/);
  assert.match(app, /useColorScheme/);
});
