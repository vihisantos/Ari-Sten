import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const welcome = read('src/components/WelcomeHero.tsx');
const app = read('App.tsx');
const previewEntry = read('AppExpoGo.tsx');
const preview = read('src/demo/AppDemo.tsx');

test('welcome retains original brand and uses non-blocking native animation', () => {
  assert.match(welcome, /ari-sten-mark-original\.png/);
  assert.match(welcome, /Animated\.parallel/);
  assert.match(welcome, /useNativeDriver: true/);
  assert.match(welcome, /sequence\.stop\(\)/);
  assert.match(welcome, /onPress=\{onStart\}/);
  assert.match(welcome, /AVALIAÇÃO FISIOTERAPÊUTICA/);
  assert.doesNotMatch(welcome, /setTimeout|fetch\(|supabase|patient_id|demonstração|fictícios/i);
});

test('preview opens directly on the product interface without demo notices', () => {
  assert.match(app, /<WelcomeHero scheme=\{scheme\} onStart=\{\(\) => setScreen\('avaliacoes'\)\}/);
  assert.match(previewEntry, /<AppDemo \/>/);
  assert.match(preview, /<WelcomeHero scheme=\{scheme\} onStart=\{onNewPatient\}/);
  assert.doesNotMatch(preview, /MODO DEMONSTRAÇÃO|DADOS FICTÍCIOS|modo demonstração|dados fictícios|não informe dados reais/i);
});
